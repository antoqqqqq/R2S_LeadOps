import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { AdminDashboard } from './AdminDashboard';
import { getDemoAccounts, getDemoUserId, setDemoUserId } from '../../services/demoRoleService';
import { StaffDashboard } from './StaffDashboard';
import { DemoAccountPicker } from '../../components/access/DemoAccountPicker';
import { useDemoAccount } from '../../hooks/useDemoAccount';

export default function DashboardScreen() {
  const router = useRouter();
  const account = useDemoAccount();
  const [accountPickerVisible, setAccountPickerVisible] = useState(false);
  const navigate = (path: string) => router.push(path as Href);
  const switchAccount = () => setAccountPickerVisible(true);

  return (
    <>
      {account.role === 'Admin' ? (
        <AdminDashboard accountName={account.fullName} onSwitchAccount={switchAccount} onNavigate={navigate} />
      ) : (
        <StaffDashboard
          role={account.role}
          fullName={account.fullName}
          onSwitchAccount={switchAccount}
        />
      )}
      <DemoAccountPicker
        visible={accountPickerVisible}
        accounts={getDemoAccounts()}
        selectedId={getDemoUserId()}
        onClose={() => setAccountPickerVisible(false)}
        onSelect={(id) => {
          setDemoUserId(id);
          setAccountPickerVisible(false);
        }}
      />
    </>
  );
}