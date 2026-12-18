import { PageAccessGate } from '../../components/access/PageAccessGate';
import ModulesScreen from '../../features/modules/ModulesScreen';

export default function ModulesRoute() {
  return (
    <PageAccessGate page="modules">
      <ModulesScreen />
    </PageAccessGate>
  );
}
