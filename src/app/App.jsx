import { Box, ChakraProvider, Spinner, useToast } from '@chakra-ui/react';
import theme from './theme'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import ScreenRouter from './components/ScreenRouter';
import Login from './components/Login';
import { useEffect, useState } from 'react';
import HomeScreen from './components/HomeScreen';
import SignUp from './components/Sign up';
import OTPVerification from './components/OTPVerification';
import SignInForm from './components/login form';
import PropertyListing from './components/propertyListing';
import PropertyDetails from './components/PropertyDetails';
import Favorites from './components/Favorites';
import PaymentBreakdown from './components/PaymentBreakdown';
import ListProperty from './components/ListProperty/ListProperty';
import Profile from './components/profile';
import IdentityVerification from './components/IdentityVerification';
import BookInspection from './components/BookInspection';
import InspectionFeedback from './components/InspectionFeedback';
import MyInspectionBookings from './components/MyInspectionBookings';
import ManagedPropertyInspections from './components/ManagedPropertyInspections';
import ManagedInspections from './components/ManagedInspections';
import Dashboard from './components/dashboard';
import ResetPassword from './components/Reset password';
import ForgotPassword from './Forgot Password';
import VerifyEmail from './components/Verify Email';
import ChangePassword from './components/changePassword';
import EditProfile from './components/Edit profile';
import SupportChat from './components/support chat';
import { createProperty, loginOutUser } from '../../api';
import UpdateProperty from './components/UpdateProperty/updateProperty';
import Wallet from './components/Wallet';
import BankVerificationForm from './components/Bank Verification Page';
import Notifications from './components/Notifications';
import AdminFinancialSummary from './components/AdminComponents/AdminFinancialSummary';
import AdminUserManagementDashboard from './components/AdminComponents/AdminUserManagement';
import AdminAllUsersPage from './components/AdminComponents/AdminAllUsersPage';
import AdminAllPropertiesPage from './components/AdminComponents/AdminAllPropertiesPage';
import AdminInspectionsPage from './components/AdminComponents/AdminInspectionsPage';
import AdminUnresolvedDisputesPage from './components/AdminComponents/AdminUnresolvedDisputesPage';
import AdminWalletManagement from './components/AdminComponents/AdminWalletManagement';
import AdminViewSingleUserWallet from './components/AdminComponents/AdminViewSingleUserWallet';
import AdminUserVerificationPage from './components/AdminComponents/AdminUserVerificationPage';
import AwaitingTransferOTPPage from './components/AdminComponents/AwaitingTransferOTPPage';
import AwaitingWithdrawalOTPPage from './components/AdminComponents/AwaitingWithdrawalOTPPage';
import LandlordReviewsPage from './components/LandlordReviewsPage';
import AppReviewsPage from './components/AppReviewsPage';
import AdminAppReviewsPage from './components/AdminComponents/AdminAppReviewsPage';
import AdminLandlordReviewsPage from './components/AdminComponents/AdminLandlordReviewsPage';
import AdminSupportChat from './components/AdminComponents/AdminSupportChat';
import { LandingPage } from './components/LandingPage';
import TermsAndPrivacy from './components/TermsAndPrivacy';

const LISTING_DRAFT_KEY = 'listingFormData';

const createEmptyListingFormData = () => ({
  title: '',
  description: '',
  propertyType: '',
  ownershipType: '',
  bedrooms: '',
  bathrooms: '',
  toilet: '',
  rentAmount: '',
  annualRent: '',
  rentDuration: 'yearly',
  negotiable: false,
  cautionDeposit: '',
  minimumLeasePeriod: 1,
  serviceCharge: '',
  serviceChargePeriod: 'yearly',
  state: '',
  area: '',
  address: '',
  landmarks: '',
  mapsLink: '',
  size: '',
  amenities: [],
  tenantPreference: 'any',
  availableFrom: '',
  photos: [],
  video: '',
  media: {
    images: [],
    videos: [],
  },
  landlordDetails: {
    fullName: '',
    phone: '',
    bankName: '',
    accountNumber: '',
    landlordEmail: '',
    landlordPhoneNumber: '',
  },
  landlordEmail: '',
  landlordPhoneNumber: '',
  termsAccepted: false,
  escrowAccepted: false,
  policyAccepted: false,
  partPayment: false,
  flexibleMoveIn: false,
  serviceFee: '',
  inspectionFee: '',
});

const normalizeListingDraft = (draft = {}) => {
  const storedMedia = draft.media ?? {};
  const photos = Array.isArray(draft.photos)
    ? draft.photos
    : Array.isArray(storedMedia.images)
      ? storedMedia.images
      : [];
  const video = Array.isArray(draft.video)
    ? draft.video[0] ?? ''
    : draft.video || (Array.isArray(storedMedia.videos) ? storedMedia.videos[0] ?? '' : '');
  const addressValue = typeof draft.address === 'string'
    ? draft.address
    : draft.address?.streetAddress ?? '';
  const stateValue = draft.state ?? draft.address?.state ?? '';
  const areaValue = draft.area ?? draft.address?.area ?? draft.address?.lga ?? '';
  const landmarksValue = draft.landmarks ?? draft.address?.landmark ?? '';
  const annualRentValue = draft.annualRent ?? draft.rentAmount ?? '';
  const rentAmountValue = draft.rentAmount ?? draft.annualRent ?? '';
  const landlordDetails = {
    ...createEmptyListingFormData().landlordDetails,
    ...(draft.landlordDetails ?? {}),
  };

  return {
    ...createEmptyListingFormData(),
    ...draft,
    annualRent: annualRentValue,
    rentAmount: rentAmountValue,

    state: stateValue,
    area: areaValue,
    address: addressValue,
    landmarks: landmarksValue,
    photos,
    video,
    media: {
      images: photos,
      videos: video ? [video] : [],
    },
    landlordDetails,
    landlordEmail: draft.landlordEmail ?? landlordDetails.landlordEmail ?? '',
    landlordPhoneNumber: draft.landlordPhoneNumber ?? landlordDetails.landlordPhoneNumber ?? '',
    termsAccepted: draft.termsAccepted ?? false,
    escrowAccepted: draft.escrowAccepted ?? false,
    policyAccepted: draft.policyAccepted ?? false,
    partPayment: draft.partPayment ?? false,
    flexibleMoveIn: draft.flexibleMoveIn ?? false,
  };
};

const loadSavedListingDraft = () => {
  const storageSources = [localStorage.getItem(LISTING_DRAFT_KEY), sessionStorage.getItem(LISTING_DRAFT_KEY)];

  for (const savedDraft of storageSources) {
    if (!savedDraft) {
      continue;
    }

    try {
      return JSON.parse(savedDraft);
    } catch (error) {
      console.error('Error parsing saved listing draft:', error);
    }
  }

  return null;
};

const persistListingDraft = (draft) => {
  const normalizedDraft = normalizeListingDraft(draft);
  const serializedDraft = JSON.stringify(normalizedDraft);

  localStorage.setItem(LISTING_DRAFT_KEY, serializedDraft);
  sessionStorage.setItem(LISTING_DRAFT_KEY, serializedDraft);

  return normalizedDraft;
};

const createMediaPayload = (items, fallbackType) =>
  items
    .filter(Boolean)
    .map((item, index) => {
      if (item instanceof File) {
        return {
          name: item.name,
          type: item.type,
          size: item.size,
          url: URL.createObjectURL(item),
        };
      }

      if (typeof item === 'string') {
        return {
          name: `${fallbackType}-${index + 1}`,
          type: fallbackType,
          size: 0,
          url: item,
        };
      }

      if (typeof item === 'object' && item.url) {
        return item;
      }

      return {
        name: `${fallbackType}-${index + 1}`,
        type: fallbackType,
        size: 0,
        url: String(item),
      };
    });


export default function App() {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [updatedFormdata, setUpdatedFormdata] = useState(null)
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const login = (userData) => {
    console.log("userdata", userData);
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };
  const logout = async () => {
    try {
      const response = await loginOutUser()
      setUser(null);
      setNotifications([]);
      localStorage.removeItem('user');
      localStorage.removeItem('notifications');
      localStorage.removeItem('token');
    } catch (error) {
      alert(" An error occured why logging out")
    }

  };
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Error parsing saved user:", error);
        localStorage.removeItem("user");
      }
    }
    setLoadingUser(false);
  }, []);

  const [formData, setFormData] = useState(() => normalizeListingDraft(loadSavedListingDraft() ?? {}));

  const handleListingSubmit = async (event) => {
    setIsLoading(true);
    const normalizedFormData = persistListingDraft(formData);

    if (!normalizedFormData.termsAccepted || !normalizedFormData.escrowAccepted || !normalizedFormData.policyAccepted) {
      alert('Please accept all terms and policies before submitting your listing.');
      setIsLoading(false);
      return;
    } else if (normalizedFormData.media.images.length === 0) {
      alert('Please upload at least one photo of the property.');
      setIsLoading(false);
      return;
    } else if (!normalizedFormData.landlordDetails.fullName || !normalizedFormData.landlordDetails.bankName || !normalizedFormData.landlordDetails.accountNumber) {
      alert('Please provide your bank account details for payment processing.');
      setIsLoading(false);
      return;
    } else if (!normalizedFormData.title || !normalizedFormData.propertyType || !normalizedFormData.bedrooms || !normalizedFormData.bathrooms || !normalizedFormData.size || !normalizedFormData.description || !normalizedFormData.state || !normalizedFormData.area) {
      alert('Please fill in all required property details before submitting your listing.');
      setIsLoading(false);
      return;
    } else if (!(normalizedFormData.rentAmount || normalizedFormData.annualRent) || !normalizedFormData.cautionDeposit) {
      alert('Please provide complete pricing information for your listing.');
      setIsLoading(false);
      return;
    } else if (normalizedFormData.media.images.length > 19) {
      alert('Please upload no more than 20 photos of the property.');
      setIsLoading(false);
      return;
    }
    else if (normalizedFormData.media.videos.length > 0) {
      const video = normalizedFormData.media.videos[0];
      if (video instanceof File) {
        if (!video.type.startsWith('video/')) {
          alert('Please upload a valid video file.');
          setIsLoading(false);
          return;
        }
        if (video.size > 50 * 1024 * 1024) {
          alert('Video file size must be less than 50MB.');
          setIsLoading(false);
          return;
        }
      } else if (typeof video === 'string') {
        // Optionally, validate video URL format here
      } else {
        alert('Invalid video format. Please upload a video file or provide a valid URL.');
        setIsLoading(false);
        return;
      }
    }
    console.log(formData)


    const formPayload = {
      ...normalizedFormData,
      ownershipType: normalizedFormData.ownershipType || formData.ownershipType || '',
      images: normalizedFormData.media.images || [],
      video: normalizedFormData.media.videos?.[0] || null,
    };

    delete formPayload._photoFiles;
    delete formPayload._videoFile;
    delete formPayload.media;
    delete formPayload.photos;

    try {
      const res = await createProperty(formPayload)
      console.log('Create property response:', res);
      toast({
        title: 'Property listing created successfully!',
        description: res?.data?.message || 'Your property listing has been submitted for verification.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      })
      // localStorage.removeItem(LISTING_DRAFT_KEY);
      // sessionStorage.removeItem(LISTING_DRAFT_KEY);
      // setFormData(createEmptyListingFormData());
      setIsLoading(false);
      setTimeout(() => {
        // `navigate` isn't available here: App renders <Router> as a child,
        // so this component sits outside Router's context and useNavigate()
        // can't be used. A hard redirect works regardless of where this runs.
        window.location.href = '/dashboard';
      }, 5000);



    } catch (error) {
      console.log(error);
      toast({
        title: 'Failed to submit listing.',
        description: error?.response?.data?.message || "An error occurred while submitting your listing. Please try again.",
        status: 'error',
        duration: 5000,
        isClosable: true,
      })
      setIsLoading(false);
    }

  };

  return (
    <ChakraProvider theme={theme}>
      {/* <ScreenRouter /> */}
      <Router>
        <Box position="absolute" top={0} left={0} width="100%" height="100%" bg="white">
          <Routes>
            <Route path="/" element={<LandingPage user={user} />} />
            <Route path="/login" element={!user ? <Login onLogin={login} /> : <Navigate to="/dashboard" />} />
            <Route path="/signup" element={!user ? <SignUp /> : <Navigate to="/dashboard" />} />
            <Route path="/terms" element={<TermsAndPrivacy initialSection="terms" />} />
            <Route path="/privacy-policy" element={<TermsAndPrivacy initialSection="privacy" />} />
            <Route path="/otp" element={loadingUser ? (<Spinner />) : user ? <OTPVerification phone={user.phone} /> : <Navigate to="/login" />} />
            <Route path="/login-form" element={!user ? <SignInForm onLogin={login} /> : <Navigate to="/dashboard" />} />
            <Route path="/forgot-password" element={!user ? <ForgotPassword /> : <Navigate to="/dashboard" />} />
            <Route path="/reset-password/:resetToken" element={!user ? <ResetPassword /> : <Navigate to="/dashboard" />} />
            <Route path="/verify/:token" element={<VerifyEmail />} />
            <Route path="/home" element={<HomeScreen user={user} />} />
            <Route path="/property-listings" element={<PropertyListing user={user} />} />
            <Route path="/favorites" element={loadingUser ? <Spinner /> : user ? <Favorites /> : <Navigate to="/login" />} />
            <Route path="/property/:id" element={<PropertyDetails user={user} />} />
            <Route path="/app-reviews" element={<AppReviewsPage />} />
            <Route path="/admin-app-reviews" element={loadingUser ? (<Spinner />) : user && (user.role === 'super_admin' || user.role === 'admin' || user.role === 'moderator') ? <AdminAppReviewsPage /> : <Navigate to="/login" />} />
            <Route path="/admin-landlord-reviews" element={loadingUser ? (<Spinner />) : user && (user.role === 'super_admin' || user.role === 'admin' || user.role === 'moderator') ? <AdminLandlordReviewsPage /> : <Navigate to="/login" />} />
            <Route path="/admin-user-reviews/:userId" element={loadingUser ? (<Spinner />) : user && (user.role === 'super_admin' || user.role === 'admin' || user.role === 'moderator') ? <AdminLandlordReviewsPage /> : <Navigate to="/login" />} />
            <Route path="/landlord-reviews/:landlordId" element={loadingUser ? (<Spinner />) : user ? <LandlordReviewsPage /> : <Navigate to="/login" />} />
            <Route path="/inspection-feedback/:id" element={loadingUser ? (<Spinner />) : user ? <InspectionFeedback /> : <Navigate to="/login" />} />
            <Route path="/my-inspections" element={loadingUser ? (<Spinner />) : user ? <MyInspectionBookings /> : <Navigate to="/login" />} />
            <Route path="/managed-property-inspections/:propertyId" element={loadingUser ? (<Spinner />) : user ? <ManagedPropertyInspections /> : <Navigate to="/login" />} />
            <Route path="/managed-inspections" element={loadingUser ? (<Spinner />) : user ? <ManagedInspections /> : <Navigate to="/login" />} />
            <Route path="/secure-payment/:id" element={loadingUser ? <Spinner /> : <PaymentBreakdown user={user} />} />
            <Route path="/book-inspection/:id" element={loadingUser ? (<Spinner />) : user ? <BookInspection /> : <Navigate to="/login" />} />
            <Route path="/dashboard" element={user ? <Dashboard user={user} setUpdatedFormdata={setUpdatedFormdata} /> : <Navigate to="/login" />} />
            <Route path="/create-listing/steps" element={user ? <ListProperty formData={formData} setFormData={setFormData} initialStep={1} onSubmit={handleListingSubmit} isLoading={isLoading} setIsLoading={setIsLoading} /> : <Navigate to="/login" />} />
            <Route path="/update-listing/steps" element={user ? <UpdateProperty updatedFormdata={updatedFormdata} setUpdatedFormdata={setUpdatedFormdata} initialStep={1} /> : <Navigate to="/login" />} />
            {/* <Route path="/create-listing/step-3" element={ user ? <ListProperty formData={formData} setFormData={setFormData} initialStep={3} onSubmit={handleListingSubmit} /> : <Navigate to="/login" />} /> */}
            {/* <Route path="/create-listing/step-4" element={ user ? <ListProperty formData={formData} setFormData={setFormData} initialStep={4} onSubmit={handleListingSubmit} /> : <Navigate to="/login" />} />  */}
            <Route path="/profile" element={loadingUser ? (<Spinner />) : user ? (<Profile onLogout={logout} user={user} />) : (<Navigate to="/login" />)} />
            {/* <Route path="/profile" element={!user ? <Navigate to="/login" /> : <Profile onLogout={logout} user={user} />} /> */}
            <Route path="/wallet" element={loadingUser ? (<Spinner />) : user ? (<Wallet user={user} />) : (<Navigate to="/login" />)} />
            <Route path="/notifications" element={loadingUser ? (<Spinner />) : user ? <Notifications user={user} /> : <Navigate to="/login" />} />
            <Route path="/bank-verification" element={loadingUser ? (<Spinner />) : user ? <BankVerificationForm user={user} /> : <Navigate to="/login" />} />
            <Route path="/verify_ID" element={loadingUser ? (<Spinner />) : user ? <IdentityVerification /> : <Navigate to="/login" />} />
            <Route path="/edit-profile" element={loadingUser ? (<Spinner />) : user ? <EditProfile user={user} /> : <Navigate to="/login" />} />
            <Route path="/change-password" element={loadingUser ? (<Spinner />) : user ? <ChangePassword user={user} /> : <Navigate to="/login" />} />
            <Route path="/security" element={loadingUser ? (<Spinner />) : user ? <ChangePassword user={user} /> : <Navigate to="/login" />} />
            <Route path="/settings" element={loadingUser ? (<Spinner />) : user ? <ListProperty /> : <Navigate to="/login" />} />
            <Route path="/support" element={loadingUser ? (<Spinner />) : user ? <SupportChat user={user} /> : <Navigate to="/login" />} />
            <Route path="/financial-dashboard" element={loadingUser ? (<Spinner />) : user && user.role == "super_admin" ? (<AdminFinancialSummary onLogout={logout} user={user} />) : (<Navigate to="/login" />)} />
            <Route path="/wallet-management" element={loadingUser ? (<Spinner />) : user && (user.role == "super_admin" || user.role == "admin") ? (<AdminWalletManagement onLogout={logout} user={user} />) : (<Navigate to="/login" />)} />
            <Route path="/view-user-wallet" element={loadingUser ? (<Spinner />) : user && (user.role == "super_admin" || user.role == "admin") ? (<AdminViewSingleUserWallet onLogout={logout} user={user} />) : (<Navigate to="/login" />)} />
            <Route path="/user-management" element={loadingUser ? (<Spinner />) : user && (user.role == "super_admin" || user.role == "admin" || user.role == "moderator") ? (<AdminUserManagementDashboard onLogout={logout} user={user} />) : (<Navigate to="/login" />)} />
            <Route path="/all-users" element={loadingUser ? (<Spinner />) : user && user.role == "super_admin" ? (<AdminAllUsersPage onLogout={logout} user={user} />) : (<Navigate to="/login" />)} />
            <Route path="/all-properties" element={loadingUser ? (<Spinner />) : user && user.role == "super_admin" ? (<AdminAllPropertiesPage onLogout={logout} user={user} />) : (<Navigate to="/login" />)} />
            <Route path="/admin-inspections" element={loadingUser ? (<Spinner />) : user && (user.role == "super_admin" || user.role == "admin" || user.role == "moderator") ? (<AdminInspectionsPage />) : (<Navigate to="/login" />)} />
            <Route path="/admin-unresolved-disputes" element={loadingUser ? (<Spinner />) : user && (user.role == "super_admin" || user.role == "admin" || user.role == "moderator") ? (<AdminUnresolvedDisputesPage />) : (<Navigate to="/login" />)} />
            <Route path="/admin-user-verification" element={loadingUser ? (<Spinner />) : user && (user.role == "super_admin" || user.role == "admin" || user.role == "moderator") ? (<AdminUserVerificationPage onLogout={logout} user={user} />) : (<Navigate to="/login" />)} />
            <Route path="/admin-support-chat" element={loadingUser ? (<Spinner />) : user && (user.role == "super_admin" || user.role == "admin" || user.role == "moderator") ? (<AdminSupportChat user={user} />) : (<Navigate to="/login" />)} />
            <Route path="/awaiting-transfer-otp" element={loadingUser ? (<Spinner />) : user && (user.role == "super_admin" || user.role == "admin") ? (<AwaitingTransferOTPPage />) : (<Navigate to="/login" />)} />
            <Route path="/awaiting-withdrawal-transfer-otp" element={loadingUser ? (<Spinner />) : user && (user.role == "super_admin" || user.role == "admin") ? (<AwaitingWithdrawalOTPPage />) : (<Navigate to="/login" />)} />
            {/* Add more routes here */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Box>
      </Router>
    </ChakraProvider >
  );
}