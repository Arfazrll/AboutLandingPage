import Navigation from './sections/navigation/App.jsx';
import './sections/navigation/style.css';
import Hero from './sections/hero/App.jsx';
import './sections/hero/style.css';
import CustomerLogos from './sections/customer-logos/App.jsx';
import './sections/customer-logos/style.css';
import FourProductsInOne from './sections/four-products-in-one/App.jsx';
import './sections/four-products-in-one/style.css';
import CustomerStories from './sections/customer-stories/App.jsx';
import './sections/customer-stories/style.css';
import ContextAwarePlaneAi from './sections/context-aware-plane-ai/App.jsx';
import './sections/context-aware-plane-ai/style.css';
import MigrationToPlane from './sections/migration-to-plane/App.jsx';
import './sections/migration-to-plane/style.css';
import CoreProjectCapabilities from './sections/core-project-capabilities/App.jsx';
import './sections/core-project-capabilities/style.css';
import SelfHosting from './sections/self-hosting/App.jsx';
import './sections/self-hosting/style.css';
import MobileWorkspace from './sections/mobile-workspace/App.jsx';
import './sections/mobile-workspace/style.css';
import AppsAgentsAndIntegrations from './sections/apps-agents-and-integrations/App.jsx';
import './sections/apps-agents-and-integrations/style.css';
import EnterpriseSecurityAnd from './sections/enterprise-security-and/App.jsx';
import './sections/enterprise-security-and/style.css';
import DeveloperToolsAndProject from './sections/developer-tools-and-project/App.jsx';
import './sections/developer-tools-and-project/style.css';
import ClosingCallToAction from './sections/closing-call-to-action/App.jsx';
import './sections/closing-call-to-action/style.css';
import Footer from './sections/footer/App.jsx';
import './sections/footer/style.css';

const sections = [
  ['navigation', Navigation],
  ['hero', Hero],
  ['customer-logos', CustomerLogos],
  ['four-products-in-one', FourProductsInOne],
  ['customer-stories', CustomerStories],
  ['context-aware-plane-ai', ContextAwarePlaneAi],
  ['migration-to-plane', MigrationToPlane],
  ['core-project-capabilities', CoreProjectCapabilities],
  ['self-hosting', SelfHosting],
  ['mobile-workspace', MobileWorkspace],
  ['apps-agents-and-integrations', AppsAgentsAndIntegrations],
  ['enterprise-security-and', EnterpriseSecurityAnd],
  ['developer-tools-and-project', DeveloperToolsAndProject],
  ['closing-call-to-action', ClosingCallToAction],
  ['footer', Footer],
];

export default function Plane() {
  const section =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('section')
      : null;

  return (
    <>
      {sections
        .filter(([folder]) => !section || folder === section)
        .map(([folder, Component]) => (
          <div
            key={folder}
            className={folder + '-root plane-section'}
            data-section={folder}
          >
            <Component />
          </div>
        ))}
    </>
  );
}
