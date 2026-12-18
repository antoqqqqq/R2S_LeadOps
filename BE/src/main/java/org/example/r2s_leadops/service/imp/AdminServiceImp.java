package org.example.r2s_leadops.service.imp;

import org.example.r2s_leadops.DTO.PageResponse;
import org.example.r2s_leadops.DTO.request.AdminUserRequest;
import org.example.r2s_leadops.DTO.request.AdminResetPasswordRequest;
import org.example.r2s_leadops.DTO.response.LeadResponse;
import org.example.r2s_leadops.DTO.response.UserResponse;
import org.example.r2s_leadops.constant.enumarate.LeadSourceEnum;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.example.r2s_leadops.constant.enumarate.UserRole;
import org.example.r2s_leadops.entity.User;
import org.example.r2s_leadops.entity.Organization;
import org.example.r2s_leadops.constant.enumarate.UserStatus;
import org.example.r2s_leadops.exception.ResourceNotFoundException;
import org.example.r2s_leadops.mapper.LeadMapper;
import org.example.r2s_leadops.mapper.UserMapper;
import org.example.r2s_leadops.repository.LeadOpportunityRepository;
import org.example.r2s_leadops.repository.OrganizationRepository;
import org.example.r2s_leadops.repository.RefreshTokenRepository;
import org.example.r2s_leadops.repository.RoleRepository;
import org.example.r2s_leadops.repository.UserRepository;
import org.example.r2s_leadops.repository.spec.LeadOpportunitySpecifications;
import org.example.r2s_leadops.service.AdminService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.List;

@Service
public class AdminServiceImp implements AdminService {

    private final UserRepository userRepository;
    private final LeadOpportunityRepository leadOpportunityRepository;
    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;
    private final OrganizationRepository organizationRepository;
    private final RefreshTokenRepository refreshTokenRepository;

    public AdminServiceImp(
            UserRepository userRepository,
            LeadOpportunityRepository leadOpportunityRepository,
            PasswordEncoder passwordEncoder,
            RoleRepository roleRepository,
            OrganizationRepository organizationRepository,
            RefreshTokenRepository refreshTokenRepository) {
        this.userRepository = userRepository;
        this.leadOpportunityRepository = leadOpportunityRepository;
        this.passwordEncoder = passwordEncoder;
        this.roleRepository = roleRepository;
        this.organizationRepository = organizationRepository;
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<List<UserResponse>> getUsers(
            int page, int size, UserRole role, UserStatus status, String search) {

        Specification<User> spec = Specification.where(hasRole(role))
                .and(hasStatus(status))
                .and(matchesSearch(search));

        var userPage = userRepository.findAll(spec, PageRequest.of(page, size));
        return PageResponse.from(userPage, UserMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        return UserMapper.toResponse(findUserOrThrow(id));
    }

    @Override
    @Transactional
    public UserResponse createUser(AdminUserRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already exists");
        }
        if (request.password() == null || request.password().isBlank()) {
            throw new IllegalArgumentException("Password is required when creating a user");
        }
        User user = new User();
        applyUserFields(user, request, email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setStatus(UserStatus.ACTIVE);
        return UserMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse updateUser(Long userId, AdminUserRequest request) {
        User user = findUserOrThrow(userId);
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCaseAndIdNot(email, user.getId())) {
            throw new IllegalArgumentException("Email already exists");
        }
        applyUserFields(user, request, email);
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }
        return UserMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse lockUser(Long userId) {
        User user = findUserOrThrow(userId);
        user.setStatus(UserStatus.LOCKED);
        return UserMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse unlockUser(Long userId) {
        User user = findUserOrThrow(userId);
        user.setStatus(UserStatus.ACTIVE);
        return UserMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<List<LeadResponse>> getUserLeads(
            Long userId, int page, int size, LeadStage stage, LeadSourceEnum source, String search) {
        findUserOrThrow(userId);

        var spec = Specification
                .where(LeadOpportunitySpecifications.hasOwner(userId))
                .and(LeadOpportunitySpecifications.hasStage(stage))
                .and(LeadOpportunitySpecifications.hasSource(source))
                .and(LeadOpportunitySpecifications.searchByPerson(search));

        var result = leadOpportunityRepository.findAll(
                spec, PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "updatedAt")));

        return PageResponse.from(result, LeadMapper::toResponse);
    }

    @Override
    @Transactional
    public void resetPassword(Long userId, AdminResetPasswordRequest request) {
        User user = findUserOrThrow(userId);
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        var refreshTokens = refreshTokenRepository.findByUser_IdAndRevokedAtIsNull(user.getId());
        refreshTokens.forEach(token -> token.setRevokedAt(java.time.Instant.now()));
        refreshTokenRepository.saveAll(refreshTokens);
    }

    private User findUserOrThrow(Long userId) {
        if (userId == null || userId < 1 || userId > Integer.MAX_VALUE) {
            throw ResourceNotFoundException.userNotFound(userId);
        }
        return userRepository.findById(userId.intValue())
                .orElseThrow(() -> ResourceNotFoundException.userNotFound(userId));
    }

    private void applyUserFields(User user, AdminUserRequest request, String email) {
        Organization organization = organizationRepository.findById(
                        toDatabaseId(request.organizationId()))
                .orElseThrow(() -> ResourceNotFoundException.organizationNotFound(request.organizationId()));
        if (!"ACTIVE".equals(organization.getStatus())) {
            throw new IllegalArgumentException("Cannot assign a user to an inactive organization");
        }
        var role = roleRepository.findByCode(request.role())
                .orElseThrow(() -> new IllegalArgumentException("User role is not configured"));
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(request.phone());
        user.setOrganization(organization);
        user.setRole(role);
    }

    private Integer toDatabaseId(Long id) {
        if (id == null || id < 1 || id > Integer.MAX_VALUE) {
            throw ResourceNotFoundException.organizationNotFound(id);
        }
        return id.intValue();
    }

    private Specification<User> hasRole(UserRole role) {
        return (root, query, cb) ->
                role == null ? null : cb.equal(root.get("role").get("code"), role);
    }

    private Specification<User> hasStatus(UserStatus status) {
        return (root, query, cb) ->
                status == null ? null : cb.equal(root.get("status"), status);
    }

    private Specification<User> matchesSearch(String search) {
        return (root, query, cb) -> {
            if (search == null || search.isBlank()) {
                return null;
            }
            String pattern = "%" + search.toLowerCase() + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("fullName")), pattern),
                    cb.like(cb.lower(root.get("email")), pattern)
            );
        };
    }
}
