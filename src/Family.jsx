import NavigationAndWalletHero from './sections/navigation-and-wallet-hero/App.jsx';
import './sections/navigation-and-wallet-hero/style.css';
import ExploreEthereum from './sections/explore-ethereum/App.jsx';
import './sections/explore-ethereum/style.css';
import SendReceiveAndSwap from './sections/send-receive-and-swap/App.jsx';
import './sections/send-receive-and-swap/style.css';
import WalletCapabilities from './sections/wallet-capabilities/App.jsx';
import './sections/wallet-capabilities/style.css';
import NftExperience from './sections/nft-experience/App.jsx';
import './sections/nft-experience/style.css';
import WatchWallets from './sections/watch-wallets/App.jsx';
import './sections/watch-wallets/style.css';
import UnderstandWalletActivity from './sections/understand-wallet-activity/App.jsx';
import './sections/understand-wallet-activity/style.css';
import WalletSecurity from './sections/wallet-security/App.jsx';
import './sections/wallet-security/style.css';
import OnboardingAndWallet from './sections/onboarding-and-wallet/App.jsx';
import './sections/onboarding-and-wallet/style.css';
import LatestFromFamily from './sections/latest-from-family/App.jsx';
import './sections/latest-from-family/style.css';
import DetailsAndRealTime from './sections/details-and-real-time/App.jsx';
import './sections/details-and-real-time/style.css';
import ProtectYourAssets from './sections/protect-your-assets/App.jsx';
import './sections/protect-your-assets/style.css';
import OrganiseYourWallet from './sections/organise-your-wallet/App.jsx';
import './sections/organise-your-wallet/style.css';
import SeeEverythingClearly from './sections/see-everything-clearly/App.jsx';
import './sections/see-everything-clearly/style.css';
import FriendsOfFamily from './sections/friends-of-family/App.jsx';
import './sections/friends-of-family/style.css';
import FrequentlyAskedQuestions from './sections/frequently-asked-questions/App.jsx';
import './sections/frequently-asked-questions/style.css';
import ExploreFamilyDownloadCall from './sections/explore-family-download-call/App.jsx';
import './sections/explore-family-download-call/style.css';
import Footer from './sections/footer/App.jsx';
import './sections/footer/style.css';

const sections = [['navigation-and-wallet-hero', NavigationAndWalletHero],
['explore-ethereum', ExploreEthereum],
['send-receive-and-swap', SendReceiveAndSwap],
['wallet-capabilities', WalletCapabilities],
['nft-experience', NftExperience],
['watch-wallets', WatchWallets],
['understand-wallet-activity', UnderstandWalletActivity],
['wallet-security', WalletSecurity],
['onboarding-and-wallet', OnboardingAndWallet],
['latest-from-family', LatestFromFamily],
['details-and-real-time', DetailsAndRealTime],
['protect-your-assets', ProtectYourAssets],
['organise-your-wallet', OrganiseYourWallet],
['see-everything-clearly', SeeEverythingClearly],
['friends-of-family', FriendsOfFamily],
['frequently-asked-questions', FrequentlyAskedQuestions],
['explore-family-download-call', ExploreFamilyDownloadCall],
['footer', Footer]];
export default function Family(){
 const section = new URLSearchParams(window.location.search).get('section');
 return <>{sections.filter(([folder])=>!section||folder===section).map(([folder,Component])=><div key={folder} className={folder+'-root family-section'} data-section={folder}><Component /></div>)}</>;
}
