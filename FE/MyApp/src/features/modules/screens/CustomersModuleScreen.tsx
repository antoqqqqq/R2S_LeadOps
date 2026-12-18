import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SearchBar } from '../../../components/common/SearchBar';
import { ModuleMetricGrid } from '../../../components/modules/ModuleMetricGrid';
import { ModuleRecordCard } from '../../../components/modules/ModuleRecordCard';
import { getAllDatabaseLeads } from '../../../services/databaseDataService';
import { colors, font, spacing } from '../../../theme';

export function CustomersModuleScreen() {
  const [search, setSearch] = useState('');
  const customers = useMemo(() => getAllDatabaseLeads().filter((lead) => lead.stage === 'won'), []);
  const filtered = customers.filter((lead) => {
    const query = search.trim().toLocaleLowerCase('vi');
    return !query
      || lead.name.toLocaleLowerCase('vi').includes(query)
      || lead.phone?.toLocaleLowerCase('vi').includes(query)
      || lead.email?.toLocaleLowerCase('vi').includes(query);
  });

  return (
    <View style={styles.content}>
      <ModuleMetricGrid items={[
        { label: 'Khách hàng chuyển đổi', value: customers.length },
        { label: 'Có email', value: customers.filter((lead) => !!lead.email).length },
      ]} />
      <Text style={styles.intro}>
        Danh sách được tổng hợp từ Lead có trạng thái “Đã đăng ký” trong snapshot; chưa có bảng khách hàng riêng.
      </Text>
      <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm tên, số điện thoại hoặc email" />
      <Text style={styles.sectionTitle}>Khách hàng ({filtered.length})</Text>
      {filtered.length ? filtered.map((lead) => (
        <ModuleRecordCard
          key={lead.id}
          title={lead.name}
          subtitle={lead.phone ?? 'Chưa có số điện thoại'}
          detail={[lead.email, lead.courseName, lead.ownerName ? `Phụ trách: ${lead.ownerName}` : undefined]
            .filter(Boolean)
            .join(' · ')}
          badge="Đã đăng ký"
          badgeTone="success"
        />
      )) : (
        <Text style={styles.empty}>Không có khách hàng phù hợp trong dữ liệu snapshot.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  intro: { color: colors.inkSoft, fontSize: font.small, lineHeight: 19 },
  sectionTitle: { color: colors.ink, fontSize: font.small, fontWeight: '800' },
  empty: { color: colors.inkSoft, fontSize: font.small, paddingVertical: spacing.md },
});
