import FAQ from "./pages/FAQS";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Founder from "./pages/Founder";
import Blogs from "./pages/blogs/Blogs";
import NotFound from "./pages/NotFound";
import HelpSupport from "./pages/HelpSupport";
import ScrollToTop from "./routes/ScrollToTop";
import MyLinks from "./dashboard/pages/MyLinks";
import QRCodes from "./dashboard/pages/QRCodes";
import Profile from "./dashboard/pages/Profile";
import Overview from "./dashboard/pages/Overview";
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/ForgotPassword";
import Analytics from "./dashboard/pages/Analytics";
import ProtectedRoute from "./routes/ProtectedRoute";
import CookiePolicy from "./pages/legal/CookiePolicy";
import PrivacyPolicy from "./pages/legal/PrivacyPolicy";
import UrlShortener from "./pages/products/URLShortener";
import DashboardLayout from "./dashboard/DashboardLayout";
import WhyLongVsBitly from "./pages/blogs/WhyLongVsBitly";
import VerifyCertificate from "./pages/VerifyCertificate";
import PublicPagesLayout from "./routes/PublicPagesLayout";
import AnalyticsPage from "./pages/products/AnalyticsPage";
import GitHubQRGuide from "./pages/Tutorials/GitHubQRGuide";
import WhyLongVsTinyURL from "./pages/blogs/WhyLongVsTinyURL";
import SmallBusinesses from "./pages/solutions/SmallBusinesses";
import ContentCreators from "./pages/solutions/ContentCreators";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LinkAnalyticsBlog from "./pages/blogs/LinkAnalyticsBlog";
import TermsAndConditions from "./pages/legal/TermsAndConditions";
import InstagramQRGuide from "./pages/Tutorials/InstagramQRGuide";
import HowToShortenALongURL from "./pages/blogs/HowToShortenALongURL";
import CustomizedQRCodeBlog from "./pages/blogs/CustomizedQRCodeBlog";
import QRCodeGeneratorPage from "./pages/products/QRCodeGeneratorPage";
import AgenciesMarketingTeams from "./pages/solutions/AgenciesMarketing";

const App = () => {
    return (
        <BrowserRouter>
            <ScrollToTop />
            <Routes>
                {/* Public */}
                <Route
                    path="/"
                    element={<Home />}
                />

                <Route element={<PublicPagesLayout />}>
                    <Route path="/about" element={<About />} />
                    <Route path="/help" element={<HelpSupport />} />
                    <Route path="/faqs" element={<FAQ />} />
                    <Route path="/blogs" element={<Blogs />} />
                    <Route path="/blogs/whylong-vs-tinyurl" element={<WhyLongVsTinyURL />} />
                    <Route path="/blogs/whylong-vs-bitly" element={<WhyLongVsBitly />} />
                    <Route path="/blogs/how-to-shorten-a-long-url" element={<HowToShortenALongURL />} />
                    <Route path="/blogs/how-to-create-customized-qr-code" element={<CustomizedQRCodeBlog />} />
                    <Route path="/blogs/what-is-link-analytics" element={<LinkAnalyticsBlog />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/legal/privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="/legal/cookie-policy" element={<CookiePolicy />} />
                    <Route path="/legal/terms-and-conditions" element={<TermsAndConditions />} />
                    <Route path="/products/qr-code-generator" element={<QRCodeGeneratorPage />} />
                    <Route path="/products/url-shortener" element={<UrlShortener />} />
                    <Route path="/products/analytics" element={<AnalyticsPage />} />
                    <Route path="/tutorials/create-github-qr-code" element={<GitHubQRGuide />} />
                    <Route path="/tutorials/create-instagram-qr-code" element={<InstagramQRGuide />} />
                    <Route path="/solutions/small-businesses" element={<SmallBusinesses />} />
                    <Route path="/solutions/content-creators" element={<ContentCreators />} />
                    <Route path="/solutions/agencies-marketing-teams" element={<AgenciesMarketingTeams />} />
                    <Route path="/verify-certificate/:certificateId" element={<VerifyCertificate />} />
                </Route>

                <Route path="/founder/kartikeya-mishra" element={<Founder />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Dashboard */}
                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/dashboard"
                        element={<DashboardLayout />}
                    >
                        <Route
                            index
                            element={<Overview />}
                        />
                        <Route path="my-links" element={<MyLinks />} />
                        <Route
                            path="qr-codes"
                            element={<QRCodes />}
                        />
                        <Route
                            /* Here i want username as a parameter but user is not defined here, fix it */
                            path="profile/:username"
                            element={<Profile />}
                        />
                        <Route
                            path="analytics"
                            element={<Analytics />}
                        />
                    </Route>
                </Route>

                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;