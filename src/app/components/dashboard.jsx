import { useEffect, useMemo, useState } from 'react';
import {
    Box,
    VStack,
    HStack,
    Input,
    InputGroup,
    InputLeftElement,
    Select,
    Grid,
    Text,
    Badge,
    Button,
    Avatar,
    Stat,
    StatLabel,
    StatNumber,
    StatHelpText,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
    Image,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    ModalCloseButton,
    useToast,
    useDisclosure,
    PinInput,
    PinInputField,
    Spinner,
    Icon,
    Stack,
    Flex,
} from '@chakra-ui/react';
import {
    Search,
    MapPin,
    Home,
    User,
    FileText,
    ShieldCheck,
    Plus,
    TrendingUp,
    Building2,
    ClipboardList,
    Briefcase,
    VerifiedIcon,
    Bell,
    BadgeEuroIcon,
    Shield,
    Star,
} from 'lucide-react';
import { Menu, MenuButton, MenuList, MenuItem, FormControl, FormLabel } from '@chakra-ui/react';
import { ChevronDownIcon } from '@chakra-ui/icons';

import PropertyCard from './PropertyCard';
import TrustBanner from './TrustBanner';
import TestimonialCard from './TestimonialCard';
import BeforeAfter from './BeforeAfter';
import FilterSearch from './FilterSearch';
import { mockInspections, mockProperties } from './mockData';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { confirmInspection, deleteProperty, getAllEscrowPayments, getAnalyticsDashboardAndProperties, getEscrowSettlementAccount, getLandlordReviews, getUnreadCount, getUserProperties, releaseFunds, releaseKeys, refundEscrow, downloadTenancyDoc, getBankcodes } from '../../../api';
import { reference } from '@popperjs/core';
import DownloadAgreementButton from './downloadAgreementButton';
import DualRatingPopover from './leaveReviewsButton';
import DualReviewModal from './leaveReviewsButton';
import EscrowDetailsModal from './EscrowDetailsModal';
import PropertyDetailsModal from './PropertyDetailsModal';
import { FiArrowLeft, FiMessageSquare, FiStar } from 'react-icons/fi';
import logo from '../../assets/logo2.png';


export default function Dashboard({ onNavigate, user, setUpdatedFormdata }) {
    const [activeTab, setActiveTab] = useState(0);
    const [transactionPin, setTransactionPin] = useState('');
    const [transactionAction, setTransactionAction] = useState('pay');
    const [listingsPage, setListingsPage] = useState(1);
    const [transactionsPage, setTransactionsPage] = useState(1);
    const [myProperties, setMyProperties] = useState([])
    const [escrowTransactions, setEscrowTransactions] = useState([])
    const [transactionsTotalPages, setTransactionsTotalPages] = useState(1);
    const [transactionsLoading, setTransactionsLoading] = useState(false);
    const [allData, setAllData] = useState({})
    const [loading, setLoading] = useState(true);
    const [recentReviews, setRecentReviews] = useState([]);
    const [reviewSummary, setReviewSummary] = useState({ averageRating: 0, totalReviews: 0 });
    const { isOpen: isReleaseOpen, onOpen: onOpenRelease, onClose: onCloseRelease } = useDisclosure();
    const [releaseCode, setReleaseCode] = useState('');
    const [selectedEscrowAction, setSelectedEscrowAction] = useState(null);
    const [settlementAccount, setSettlementAccount] = useState(null);
    const [settlementLoading, setSettlementLoading] = useState(false);
    const [releasing, setReleasing] = useState(false);
    const [authCode, setAuthCode] = useState("");
    const { isOpen: isRefundOpen, onOpen: onOpenRefund, onClose: onCloseRefund } = useDisclosure();
    const [refundReason, setRefundReason] = useState('');
    const [refundAuthCode, setRefundAuthCode] = useState('');
    const [refunding, setRefunding] = useState(false);
    const { isOpen: isDetailOpen, onOpen: onOpenDetails, onClose: onCloseDetails } = useDisclosure();
    const [selectedPropertyDetails, setSelectedPropertyDetails] = useState(null);
    const { isOpen: isEscrowDetailOpen, onOpen: onOpenEscrowDetails, onClose: onCloseEscrowDetails } = useDisclosure();
    const [selectedEscrowDetails, setSelectedEscrowDetails] = useState(null);
    const [releasedEscrows, setReleasedEscrows] = useState("0")
    const [releasingEscrows, setReleasingEscrows] = useState("0")
    const [releaseFailedEscrows, setReleaseFailedEscrows] = useState("0")
    const [refundedEscrows, setRefundedEscrows] = useState("0")
    const [totalProperties, setTotalProperties] = useState(0)
    const [downloading, setDownloading] = useState(false);
    const [unreadNotificationsCount, setUnreadNotificationsCount] = useState("0")
    const [propertyStatusFilter, setPropertyStatusFilter] = useState('all');
    const [propertyTitleFilter, setPropertyTitleFilter] = useState('');
    const [showPropertyFilters, setShowPropertyFilters] = useState(false);
    const [escrowStatusFilter, setEscrowStatusFilter] = useState('all');
    const [escrowTitleFilter, setEscrowTitleFilter] = useState('');
    const [showEscrowFilters, setShowEscrowFilters] = useState(false);
    const [banks, setBanks] = useState([]);

    const location = useLocation();

    const openPropertyDetails = (property) => {
        setSelectedPropertyDetails(property);
        onOpenDetails();
    };

    const openEscrowDetails = (escrow) => {
        setSelectedEscrowDetails(escrow);
        onOpenEscrowDetails();
    };

    const { parameter } = location.state || {};
    const tab = parameter
    console.log("user tab", tab)

    const itemsPerPage = 4;
    const { isOpen: isPinOpen, onOpen: onOpenPin, onClose: onClosePin } = useDisclosure();
    const escrowStatusOptions = [
        'all',
        'pending',
        'funded',
        'handover_requested',
        'landlord_confirmed',
        'inspection_confirmed',
        'releasing',
        'released',
        'release_failed',
        'refund_failed',
        'refunded',
        'disputed',
        'cancelled',
        'awaiting_transfer_otp',
        'awaiting_manual_transfer',
        'refund_requested',
    ];

    const escrowStatusCounts = useMemo(() => {
        const counts = { all: escrowTransactions.length };

        escrowStatusOptions.forEach((status) => {
            if (status === 'all') return;
            counts[status] = escrowTransactions.filter((escrow) => {
                const currentStatus = String(escrow?.status || escrow?.state || 'unknown').toLowerCase();
                return currentStatus === status;
            }).length;
        });

        return counts;
    }, [escrowTransactions]);

    const filteredEscrowTransactions = useMemo(() => {
        const titleQuery = escrowTitleFilter.trim().toLowerCase();

        return escrowTransactions.filter((escrow) => {
            const currentStatus = String(escrow?.status || escrow?.state || 'unknown').toLowerCase();
            const propertyTitle = String(
                escrow?.title ||
                escrow?.propertyTitle ||
                escrow?.property?.title ||
                escrow?.property?.name ||
                ''
            ).toLowerCase();

            const matchesStatus = escrowStatusFilter === 'all' || currentStatus === escrowStatusFilter;
            const matchesTitle = !titleQuery || propertyTitle.includes(titleQuery);

            return matchesStatus && matchesTitle;
        });
    }, [escrowTransactions, escrowStatusFilter, escrowTitleFilter]);

    const propertyStatusOptions = ['all', 'available', 'under_offer', 'rented', 'archived'];

    const filteredPropertyListings = useMemo(() => {
        const searchQuery = propertyTitleFilter.trim().toLowerCase();

        return myProperties.filter((item) => {
            const currentStatus = String(item?.listingStatus || item?.status || 'available').toLowerCase();
            const title = String(item?.title || '').toLowerCase();
            const matchesStatus = propertyStatusFilter === 'all'
                || (propertyStatusFilter === 'archived' ? ['archive', 'archived'].includes(currentStatus) : currentStatus === propertyStatusFilter);
            const matchesTitle = !searchQuery || title.includes(searchQuery);

            return matchesStatus && matchesTitle;
        });
    }, [myProperties, propertyStatusFilter, propertyTitleFilter]);

    const listingsTotalPages = Math.max(1, Math.ceil(filteredPropertyListings.length / itemsPerPage));
    const navigate = useNavigate()
    // Pagination calculations for listings
    const safeListingsPage = Math.min(listingsPage, listingsTotalPages);
    const listingsStartIndex = (safeListingsPage - 1) * itemsPerPage;
    const listingsEndIndex = listingsStartIndex + itemsPerPage;
    const paginatedListings = filteredPropertyListings.slice(listingsStartIndex, listingsEndIndex);


    // Pagination calculations for transactions
    // transactions pagination handled by API; UI buttons use `transactionsTotalPages`
    useEffect(() => {
        const fetchBanks = async () => {
            try {
                const res = await getBankcodes();
                setBanks(res.data.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchBanks();
    }, []);

    useEffect(() => {
        if (tab == 1) {
            setActiveTab(1)
        }
        else if (tab == 2) {
            setActiveTab(2)
        } else {
            setActiveTab(0)
        }

        const fetchProperties = async () => {
            try {
                const analyticsResponse = await getAnalyticsDashboardAndProperties();
                setMyProperties(analyticsResponse.data.data.propertiesWithInquiries || []);
                setListingsPage(1)
                setTotalProperties(analyticsResponse.data.data.totalProperties / itemsPerPage)
                setAllData(analyticsResponse.data.data || {});
                console.log("this is the anyalytics", analyticsResponse)
            } catch (error) {
                console.error("Failed to fetch properties:", error);
                setMyProperties([]);
            }
        };

        const fetchUnreadCount = async () => {
            console.log("counting unread")
            try {
                const response = await getUnreadCount();
                const count = response?.data?.data?.count ?? response?.data?.count ?? response?.data ?? 0;
                setUnreadNotificationsCount(Number(count) || 0);
                console.log("count", count)
            } catch (error) {
                console.error('Failed to fetch unread notifications count:', error);
                setUnreadNotificationsCount(0);
            }
        };

        const fetchLandlordReviews = async () => {
            const landlordId = user?._id || user?.id || user?.userId;
            if (!landlordId) {
                setRecentReviews([]);
                setReviewSummary({ averageRating: 0, totalReviews: 0 });
                return;
            }

            try {
                const response = await getLandlordReviews(landlordId);
                const payload = response?.data?.data || response?.data || {};
                console.log('Landlord reviews response:', payload);
                const reviews = Array.isArray(payload.reviews) ? payload.reviews : [];
                const summary = payload.summary || {};
                const averageRating = Number(summary.averageRating ?? 0);
                const totalReviews = Number(summary.totalReviews ?? payload.pagination?.total ?? reviews.length ?? 0);

                setRecentReviews(reviews.slice(0, 3));
                console.log('Recent reviews:', reviews.slice(0, 3));
                setReviewSummary({
                    averageRating,
                    totalReviews,
                });
            } catch (error) {
                console.error('Failed to fetch landlord reviews:', error);
                setRecentReviews([]);
                setReviewSummary({ averageRating: 0, totalReviews: 0 });
            }
        };

        const loadDashboard = async () => {
            await Promise.all([fetchProperties(), fetchUnreadCount(), fetchLandlordReviews()]);
            setLoading(false);
        };

        loadDashboard();
    }, [user?._id, user?.id, user?.userId]);

    // Fetch escrow transactions for the current transactionsPage
    useEffect(() => {
        let mounted = true;
        const fetchEscrowPage = async (page = 1) => {
            setTransactionsLoading(true);
            try {
                const resp = await getAllEscrowPayments({ page, limit: itemsPerPage });
                console.log("escrow transactions response", resp);
                const data = resp?.data?.data?.escrow || resp?.data || {};
                console.log("escrow:", resp.data.data.pagination.total)
                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data.payments)
                        ? data.payments
                        : Array.isArray(data.items)
                            ? data.items
                            : Array.isArray(data.transactions)
                                ? data.transactions
                                : [];

                const pagination = resp.data.data.pagination || resp?.data?.pagination || data.meta || {};
                const totalPages = pagination.pages || pagination.totalPages || pagination.pageCount || Math.ceil((pagination.total || list.length) / itemsPerPage) || 1;
                const released = resp.data.data.released
                const releasing = resp.data.data.releasing
                const release_failed = resp.data.data.release_failed
                const refunded = resp.data.data.refunded

                if (!mounted) return;
                setEscrowTransactions(list);
                setTransactionsTotalPages(totalPages);
                setReleasedEscrows(released)
                setReleasingEscrows(releasing)
                setReleaseFailedEscrows(release_failed)
                setRefundedEscrows(refunded)

            } catch (err) {
                console.error('Failed to load escrow transactions', err);
                if (mounted) setEscrowTransactions([]);
            } finally {
                if (mounted) setTransactionsLoading(false);
            }
        };

        fetchEscrowPage(transactionsPage);
        return () => { mounted = false; };
    }, [transactionsPage]);


    const openPinModal = (action) => {
        setTransactionAction(action);
        onOpenPin();
    };

    const handlePinSubmit = () => {
        if (transactionPin.trim().length < 4) {
            alert('Please enter your 4-digit transaction PIN.');
            return;
        }

        const actionLabel = transactionAction === 'refund' ? 'refund request' : 'payment';

        setTransactionPin('');
        onClosePin();
        alert(`Transaction initiated. Please check your email to complete the ${actionLabel}.`);
    };

    const deleteMyProperty = (id) => {
        (async () => {
            try {
                const response = await deleteProperty(id);
                console.log("item deleted", response);
                toast({ title: 'Property deleted', status: 'success' });

            } catch (error) {
                console.log("not deleted", error.response);
                toast({ title: error.response.data.message, status: 'error' });
            }
        })();
    }

    const toast = useToast();

    const getBankName = (code) => {
        const safeCode = String(code || '').trim();
        if (!safeCode) return 'Bank not provided';
        const bank = banks.find((b) => b.code === safeCode || b.bankCode === safeCode || b.code === String(safeCode));
        return bank ? bank.name : safeCode;
    };

    const loadSettlementAccount = async (escrowId) => {
        if (!escrowId) return;

        setSettlementLoading(true);
        setSettlementAccount(null);

        try {
            const response = await getEscrowSettlementAccount(escrowId);
            const payload = response?.data?.data ?? response?.data ?? {};
            console.log('Escrow settlement account response:', payload);
            setSettlementAccount(payload);
        } catch (error) {
            console.error('Failed to fetch escrow settlement account', error);
            setSettlementAccount(null);
            toast({
                title: 'Settlement details unavailable',
                description: error?.response?.data?.message || 'Could not load the recipient details for this payout.',
                status: 'warning',
                duration: 5000,
                isClosable: true,
            });
        } finally {
            setSettlementLoading(false);
        }
    };

    const handleEscrowAction = async (action, escrow) => {
        // placeholder handlers - replace with real API calls as needed
        console.log(`escrow action: ${action}`, escrow);
        switch (action) {
            case 'release':
                setSelectedEscrowAction(escrow);
                setReleaseCode('');
                setAuthCode('');
                setSettlementAccount(null);
                await loadSettlementAccount(escrow?._id || escrow?.id || escrow?.escrowId);
                onOpenRelease();
                return;
            case 'refund':
                setSelectedEscrowAction(escrow);
                setRefundReason('');
                setRefundAuthCode('');
                onOpenRefund();
                return;
            case 'dispute':
                toast({ title: 'Dispute submitted', status: 'warning' });
                break;
            case 'inspected':
                handleInspected(escrow)
                break;
            default:
                toast({ title: 'Action triggered', status: 'info' });
        }
    };

    const editProperty = (data) => {
        // setUpdatedFormdata(data);
        navigate("/update-listing/steps", { state: { property: data } })
    }

    const handleReleasedKeys = async (id) => {
        console.log("testing response", id);
        try {
            const res = await releaseKeys(id);

            toast({
                title: "Release confirmation",
                description: res.data?.message || "Keys released successfully",
                status: "success",
                duration: 5000,
                isClosable: true,
            });
        } catch (error) {
            console.log("testing response", error.response);

            toast({
                title: "Release confirmation",
                description: error.response?.data?.message || "Something went wrong",
                status: "error",
                duration: 5000,
                isClosable: true,
            });
        }
    };


    const handleInspected = async (escrow) => {
        console.log("called inspect");
        try {
            const res = await confirmInspection(escrow._id);
            console.log(res?.data?.data?.message);

            setEscrowTransactions(prev =>
                prev.map(item =>
                    item._id === escrow._id
                        ? { ...item, status: "inspection_confirmed" }
                        : item
                )
            );

            toast({
                title: 'Inspection confirmation',
                description: res?.response?.data?.data?.message,
                status: 'success',
                duration: 5000,
                isClosable: true,
            });
        } catch (error) {
            // console.log("this is the error response:", error?.response?.data?.message);
            toast({
                title: 'Release Info',
                description: error?.response?.data?.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        }
    };


    const submitRefund = async (escrow) => {
        if (!selectedEscrowAction) return;

        if (!refundReason || refundReason.trim().length < 5) {
            toast({
                title: "Refund Request",
                description: "Enter a valid reason for refund (min 5 chars)",
                status: "warning",
                duration: 5000,
                isClosable: true,
            });
            return;
        }

        if (!refundAuthCode || refundAuthCode.trim().length < 4) {
            toast({
                title: "Refund Request",
                description: "Enter your authenticator code",
                status: "warning",
                duration: 5000,
                isClosable: true,
            });
            return;
        }

        setRefunding(true);
        try {
            const id =
                selectedEscrowAction._id ||
                selectedEscrowAction.id ||
                selectedEscrowAction.reference;

            const res = await refundEscrow(id, refundReason, refundAuthCode);

            toast({
                title: "Refund Request",
                description: res?.data?.message || "Refund requested successfully",
                status: "success",
                duration: 5000,
                isClosable: true,
            });

            onCloseRefund();
            setSelectedEscrowAction(null);
            setRefundReason("");
            setRefundAuthCode("");
            setEscrowTransactions((prev) =>
                prev.map((item) =>
                    item._id === selectedEscrowAction._id
                        ? { ...item, status: "refunded" }
                        : item
                )
            );
        } catch (err) {
            console.error("Refund failed", err);
            toast({
                title: "Refund Request",
                description: err?.response?.data?.message || "Failed to request refund",
                status: "error",
                duration: 5000,
                isClosable: true,
            });
        } finally {
            setRefunding(false);
        }
    };


    const downloadAgreement = async (escrowId) => {
        setDownloading(true);
        try {
            const response = await downloadTenancyDoc(escrowId); // already blob
            const blob = response.data; // axios puts blob in .data
            console.log(response)
            const url = URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = `LazyHome-Tenancy-${escrowId}.pdf`; // use escrowId or tenancyId
            document.body.appendChild(a);
            a.click();
            a.remove();

            URL.revokeObjectURL(url);
        } finally {
            setDownloading(false);
        }
    };

    // const downloadAgreement = async (id) => {
    //     const token = localStorage.getItem("accessToken");
    //     const res = await fetch(`/api/v1/escrow/tenancy/${id}/download`, {
    //         headers: { Authorization: `Bearer ${token}` }
    //     });
    //     const blob = await res.blob();
    //     const url = window.URL.createObjectURL(blob);
    //     const a = document.createElement("a");
    //     a.href = url;
    //     a.download = `tenancy-${id}.pdf`;
    //     a.click();
    //     window.URL.revokeObjectURL(url);
    // };



    if (loading) {
        return (
            <Box
                minH="100vh"
                bg="brand.background"
                display="flex"
                justifyContent="center"
                alignItems="center"
            >
                <VStack spacing={4} p={8} bg="white" borderRadius="xl" boxShadow="lg">
                    <Spinner size="xl" color="brand.primary" thickness="4px" />
                    <Text fontSize="lg" fontWeight="600" color="brand.gray.700">
                        Loading my Dashboard
                    </Text>
                </VStack>
            </Box>
        );
    }

    if (!myProperties) {
        return (
            <Box
                minH="100vh"
                bg="brand.background"
                display="flex"
                justifyContent="center"
                alignItems="center"
            >
                <VStack spacing={4} p={8} bg="white" borderRadius="xl" boxShadow="lg">
                    <Icon as={AlertCircle} w={10} h={10} color="red.500" />
                    <Text fontSize="lg" fontWeight="600" color="brand.gray.700">
                        My properties not found.
                    </Text>
                </VStack>
            </Box>
        );
    }

    return (
        <Box minH="100vh" bg="brand.background" pb="80px">
            <VStack spacing={0} align="stretch">
                <Box bg="brand.primary" px={{ base: 4, sm: 6, md: 8, lg: 12 }} pt={{ base: 10, md: 12 }} pb={4}>
                    <Box maxW="1400px" mx="auto" w="100%">
                        <HStack justify="space-between" mb={4} flexWrap="wrap" rowGap={3}>
                            <VStack align="start" spacing={0}>
                                {/* <Text fontSize={{ base: 'xl', md: '2xl' }} fontWeight="bold" color="white">
                                    RentGidi
                                </Text> */}
                                <Image src={logo} alt="RentGidi Logo" w={{ base: "80px", sm: "80px", md: "150px" }} />
                                <Text fontSize="xs" color="whiteAlpha.800">
                                    Welcome back, {user.fullName.split(' ')[0]}!
                                </Text>
                            </VStack>

                            <HStack spacing={3} align="center">
                                {/* {Number(unreadNotificationsCount) <= 0 && ( */}
                                <Link to="/notifications" >
                                    <Box position="relative" display="flex" alignItems="center" justifyContent="center">
                                        <HStack spacing={2} align="center">
                                            {user.role !== 'user' &&
                                                (<Link to="/user-management" style={{ textDecoration: 'none', }}>
                                                    <Box
                                                        bg="whiteAlpha.200"
                                                        border="1px solid"
                                                        borderColor="whiteAlpha.300"
                                                        borderRadius="full"
                                                        p={2.5}
                                                        display="flex"
                                                        alignItems="center"
                                                        justifyContent="center"
                                                        cursor="pointer"
                                                    >
                                                        <Icon as={Shield} color="white" boxSize={4} />
                                                    </Box>
                                                </Link>)}

                                            <Box
                                                bg="whiteAlpha.200"
                                                border="1px solid"
                                                borderColor="whiteAlpha.300"
                                                borderRadius="full"
                                                p={2.5}
                                                display="flex"
                                                alignItems="center"
                                                justifyContent="center"
                                                cursor="pointer"
                                            >
                                                <Icon as={Bell} color="white" boxSize={4} />
                                            </Box>
                                        </HStack>
                                        <Badge
                                            position="absolute"
                                            top="-4px"
                                            right="-2px"
                                            borderRadius="full"
                                            colorScheme="red"
                                            fontSize="10px"
                                            px={1.5}
                                            minW="18px"
                                            h="18px"
                                            display="flex"
                                            alignItems="center"
                                            justifyContent="center"
                                        >
                                            {unreadNotificationsCount}
                                        </Badge>
                                    </Box>
                                </Link>
                                {/* )} */}

                                <Avatar
                                    size="md"
                                    name={user.fullName || "John Adeyemi"}
                                    src={user.image || "https://images.unsplash.com/photo-1740252117044-2af197eea287?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"}
                                    cursor="pointer"
                                />
                            </HStack>
                        </HStack>

                        <Tabs
                            index={activeTab}
                            onChange={setActiveTab}
                            variant="unstyled"
                            colorScheme="whiteAlpha"
                        >
                            <TabList
                                bg="whiteAlpha.200"
                                borderRadius="lg"
                                p={1}
                                overflowX="auto"
                                css={{
                                    '&::-webkit-scrollbar': { display: 'none' },
                                    scrollbarWidth: 'none',
                                }}
                            >

                                <Tab
                                    fontSize="sm"
                                    fontWeight="600"
                                    color="whiteAlpha.800"
                                    _selected={{
                                        bg: 'white',
                                        color: 'brand.primary',
                                        borderRadius: 'md',
                                    }}
                                    flex={1}
                                    minW="fit-content"
                                    py={2}
                                >
                                    <HStack spacing={2}>
                                        <Building2 size={16} />
                                        <Text>My Listings</Text>
                                    </HStack>
                                </Tab>
                                <Tab
                                    fontSize="sm"
                                    fontWeight="600"
                                    color="whiteAlpha.800"
                                    _selected={{
                                        bg: 'white',
                                        color: 'brand.primary',
                                        borderRadius: 'md',
                                    }}
                                    flex={1}
                                    minW="fit-content"
                                    py={2}
                                >
                                    <HStack spacing={2}>
                                        <ClipboardList size={16} />
                                        <Text>My Deals</Text>
                                    </HStack>
                                </Tab>
                                <Tab
                                    fontSize="sm"
                                    fontWeight="600"
                                    color="whiteAlpha.800"
                                    _selected={{
                                        bg: 'white',
                                        color: 'brand.primary',
                                        borderRadius: 'md',
                                    }}
                                    flex={1}
                                    minW="fit-content"
                                    py={2}
                                >
                                    <HStack spacing={2}>
                                        <Briefcase size={16} />
                                        <Text>Stats</Text>
                                    </HStack>
                                </Tab>
                            </TabList>

                            <TabPanels>


                                {/* MY LISTINGS TAB */}
                                <TabPanel p={0}>
                                    <VStack spacing={4} align="stretch" pt={4}>
                                        <Button
                                            as={Link}
                                            to="/create-listing/steps"
                                            variant="solid"
                                            size="lg"
                                            bg="white"
                                            color="brand.primary"
                                            leftIcon={<Plus size={20} />}
                                            _hover={{ bg: 'whiteAlpha.900' }}
                                        >
                                            Create New Listing
                                        </Button>

                                        <Box bg="white" borderRadius="lg" p={4}>
                                            <HStack justify="space-between" flexWrap="wrap" rowGap={3}>
                                                <VStack align="start" spacing={0}>
                                                    <Text fontSize={{ base: 'lg', md: '2xl' }} fontWeight="bold" color="brand.primary">
                                                        {myProperties.reduce((total, property) => total + (property.approved ? 1 : 0), 0)}
                                                    </Text>
                                                    <Text fontSize="xs" color="brand.gray.600">
                                                        Active Listings
                                                    </Text>
                                                </VStack>
                                                <VStack align="start" spacing={0}>
                                                    <Text fontSize={{ base: 'lg', md: '2xl' }} fontWeight="bold" color="brand.success">
                                                        ₦{myProperties.reduce((total, property) => total + property.rentAmount, 0).toLocaleString()}
                                                    </Text>
                                                    <Text fontSize="xs" color="brand.gray.600">
                                                        Total Value
                                                    </Text>
                                                </VStack>
                                                <VStack align="start" spacing={0}>
                                                    <Text fontSize={{ base: 'lg', md: '2xl' }} fontWeight="bold" color="brand.warning">
                                                        {myProperties.reduce((total, property) => total + (property.approved === false ? 1 : 0), 0)}
                                                    </Text>
                                                    <Text fontSize="xs" color="brand.gray.600">
                                                        Pending approval
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                        </Box>
                                    </VStack>
                                </TabPanel>

                                {/* MY DEALS TAB */}
                                <TabPanel p={0}>
                                    <VStack spacing={4} align="stretch" pt={4}>
                                        <Grid templateColumns={{ base: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={3}>
                                            <Box bg="white" borderRadius="lg" p={4} textAlign="center">
                                                <Text fontSize="2xl" fontWeight="bold" color="brand.success">
                                                    {releasingEscrows}
                                                </Text>
                                                <Text fontSize="xs" color="brand.gray.600">
                                                    Releasing
                                                </Text>
                                            </Box>
                                            <Box bg="white" borderRadius="lg" p={4} textAlign="center">
                                                <Text fontSize="2xl" fontWeight="bold" color="brand.primary">
                                                    {releasedEscrows}
                                                </Text>
                                                <Text fontSize="xs" color="brand.gray.600">
                                                    Released
                                                </Text>
                                            </Box>
                                            <Box bg="white" borderRadius="lg" p={4} textAlign="center">
                                                <Text fontSize="2xl" fontWeight="bold" color="brand.accent">
                                                    {refundedEscrows}
                                                </Text>
                                                <Text fontSize="xs" color="brand.gray.600">
                                                    Refunded
                                                </Text>
                                            </Box>
                                            <Box bg="white" borderRadius="lg" p={4} textAlign="center">
                                                <Text fontSize="2xl" fontWeight="bold" color="brand.warning">
                                                    {releaseFailedEscrows}
                                                </Text>
                                                <Text fontSize="xs" color="brand.gray.600">
                                                    Release failed
                                                </Text>
                                            </Box>
                                        </Grid>

                                        <Text fontSize="sm" fontWeight="600" color="white">
                                            Recent Activity
                                        </Text>
                                    </VStack>
                                </TabPanel>

                                {/* STATS TAB */}
                                <TabPanel p={0}>
                                    <VStack spacing={4} align="stretch" pt={4}>
                                        <Grid templateColumns={{ base: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={3}>
                                            <Box bg="white" borderRadius="lg" p={4}>
                                                <Stat>
                                                    <StatLabel color="brand.gray.600" fontSize="xs">
                                                        Total Earnings
                                                    </StatLabel>
                                                    <StatNumber color="brand.primary" fontSize="xl">
                                                        ₦{allData.totalRevenue}
                                                    </StatNumber>
                                                    <StatHelpText color="brand.success" fontSize="xs">
                                                        <TrendingUp size={12} style={{ display: 'inline' }} /> +15%
                                                    </StatHelpText>
                                                </Stat>
                                            </Box>

                                            <Box bg="white" borderRadius="lg" p={4}>
                                                <Stat>
                                                    <StatLabel color="brand.gray.600" fontSize="xs">
                                                        Average Rating
                                                    </StatLabel>
                                                    <StatNumber color="brand.primary" fontSize="xl">
                                                        {reviewSummary.averageRating.toFixed(1)} <Star size={14} style={{ display: 'inline' }} />
                                                    </StatNumber>
                                                    <StatHelpText color="brand.gray.600" fontSize="xs">
                                                        {reviewSummary.totalReviews} reviews
                                                    </StatHelpText>
                                                </Stat>
                                            </Box>

                                            <Box bg="white" borderRadius="lg" p={4}>
                                                <Stat>
                                                    <StatLabel color="brand.gray.600" fontSize="xs">
                                                        Total Properties listed
                                                    </StatLabel>
                                                    <StatNumber color="brand.primary" fontSize="xl">
                                                        {allData.totalProperties}
                                                    </StatNumber>
                                                    <StatHelpText color="brand.success" fontSize="xs">
                                                        +2 this month
                                                    </StatHelpText>
                                                </Stat>
                                            </Box>

                                            <Box bg="white" borderRadius="lg" p={4}>
                                                <Stat>
                                                    <StatLabel color="brand.gray.600" fontSize="xs">
                                                        Success Rate
                                                    </StatLabel>
                                                    <StatNumber color="brand.success" fontSize="xl">
                                                        94%
                                                    </StatNumber>
                                                    <StatHelpText color="brand.gray.600" fontSize="xs">
                                                        Last 30 days
                                                    </StatHelpText>
                                                </Stat>
                                            </Box>
                                        </Grid>

                                        <Text fontSize="sm" fontWeight="600" color="white">
                                            Performance Overview
                                        </Text>
                                    </VStack>
                                </TabPanel>
                            </TabPanels>
                        </Tabs>
                    </Box>
                </Box>


                {activeTab === 0 && (
                    <VStack align="stretch" px={{ base: 4, sm: 6, md: 8, lg: 12 }} pt={6} spacing={4} maxW="1400px" mx="auto" w="100%">
                        <Text fontSize="lg" fontWeight="600" color="brand.gray.800">
                            My Property Listings
                        </Text>

                        <Button
                            // alignSelf="flex-start"
                            size="sm"
                            
                            bg="white"
                            color="brand.primary"
                            _hover={{ bg: 'whiteAlpha.900' }}
                            leftIcon={<ClipboardList size={16} />}
                            onClick={() => navigate('/managed-inspections')}
                        >
                            View all property inspections
                        </Button>

                        <Box bg="white" p={3} borderRadius="lg" boxShadow="sm">
                            <Flex justify="space-between" align="center" mb={showPropertyFilters ? 3 : 0}>
                                <Text fontSize="sm" fontWeight="600" color="brand.gray.800">Filters</Text>
                                <Button size="sm" variant="ghost" onClick={() => setShowPropertyFilters((prev) => !prev)}>
                                    {showPropertyFilters ? 'Hide filters' : 'Show filters'}
                                </Button>
                            </Flex>

                            {showPropertyFilters && (
                                <VStack align="stretch" spacing={3}>
                                    <Input
                                        placeholder="Filter by title"
                                        value={propertyTitleFilter}
                                        onChange={(e) => setPropertyTitleFilter(e.target.value)}
                                        maxW="320px"
                                    />
                                    <HStack spacing={2} wrap="wrap">
                                        {propertyStatusOptions.map((status) => (
                                            <Button
                                                key={status}
                                                size="sm"
                                                variant={propertyStatusFilter === status ? 'solid' : 'outline'}
                                                colorScheme={propertyStatusFilter === status ? 'green' : 'gray'}
                                                onClick={() => setPropertyStatusFilter(status)}
                                            >
                                                {status === 'all' ? 'All' : status.replace(/_/g, ' ')}
                                            </Button>
                                        ))}
                                    </HStack>
                                </VStack>
                            )}
                        </Box>

                        {filteredPropertyListings.length === 0 ? (
                            <Box bg="white" p={6} borderRadius="lg" textAlign="center" color="gray.500">
                                No properties match the current filters.
                            </Box>
                        ) : (
                            <>
                                <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" }} gap={4}>
                                    {paginatedListings.map((item, index) => (
                                        <Stack
                                            key={index}
                                            p={4}
                                            bg="white"
                                            borderRadius="lg"
                                            spacing={4}
                                            boxShadow="sm"
                                            cursor="pointer"
                                            _hover={{ boxShadow: 'md' }}
                                            direction={{ base: 'column', md: 'row' }}
                                        >
                                            <Image
                                                src={item.media.images[0].url}
                                                alt="item"
                                                borderRadius="lg"
                                                h={{ base: '180px', md: '100px' }}
                                                w={{ base: '100%', md: '100px' }}
                                                objectFit="cover"
                                            />

                                            <VStack align="start" flex={1} spacing={1}>
                                                <Text fontWeight="600" fontSize="sm">
                                                    {item.title} {item.verificationStatus == "fully_verified" && (
                                                        <Badge
                                                            colorScheme="green"
                                                            variant="default"
                                                            borderRadius="full"
                                                            p={0.5}
                                                        >
                                                            <Icon as={VerifiedIcon} boxSize={3.5} />
                                                        </Badge>
                                                    )}
                                                </Text>
                                                <Text fontSize="xs" color="brand.gray.600">
                                                    {item.address.area}, {item.address.state}
                                                </Text>
                                                <HStack>
                                                    {item.listingStatus == "rented" ? (
                                                        <Badge variant="verified" fontSize="xs">Rent Paid</Badge>
                                                    ) : (
                                                        <Text fontSize="xs" color="brand.gray.600">{item.listingStatus}</Text>
                                                    )}
                                                </HStack>
                                                <Text fontSize="xs" color="brand.gray.600">₦{item.rentAmount.toLocaleString()} {item.rentDuration}</Text>
                                            </VStack>

                                            <VStack align={{ base: 'start', md: 'stretch' }} spacing={1} textAlign={{ base: 'left', md: 'right' }}>
                                                <Menu>
                                                    <HStack gap={1} width={{ base: '100%', md: 'auto' }}>
                                                        <Button onClick={() => openPropertyDetails(item)} width={{ base: '100%', md: 'auto' }} size="sm">
                                                            Details
                                                        </Button>
                                                        <MenuButton size="sm" as={Button} rightIcon={<ChevronDownIcon />} >

                                                        </MenuButton>
                                                    </HStack>
                                                    <MenuList>
                                                        {item.listingStatus == "under_offer" && (
                                                            <MenuItem onClick={() => handleReleasedKeys(item._id)}>Released keys</MenuItem>
                                                        )}
                                                        <MenuItem onClick={() => navigate(`/managed-property-inspections/${item._id}`)}>
                                                            View inspections
                                                        </MenuItem>
                                                        <MenuItem>Share Property</MenuItem>
                                                        <MenuItem onClick={() => editProperty(item)}>Update property</MenuItem>
                                                        <MenuItem onClick={() => deleteMyProperty(item._id)}>Delete Property</MenuItem>
                                                    </MenuList>
                                                </Menu>
                                                <Text fontSize="xs" color="brand.gray.500">
                                                    {item.approved ? 'Approved' : 'Pending Approval'}
                                                </Text>
                                                <Text fontSize="xs" color="brand.gray.500">
                                                    {item.inquiries.length} new inquiries
                                                </Text>
                                                <Text fontSize="xs" color="red.500">
                                                    {allData.disputedProperties.reduce((count, prop) => prop._id === item._id ? count + 1 : count, 0)} new dispute
                                                </Text>
                                            </VStack>
                                        </Stack>
                                    ))}
                                </Grid>

                                <HStack justify="center" spacing={2} mt={4} flexWrap="wrap" rowGap={2}>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setListingsPage((prev) => Math.max(prev - 1, 1))}
                                        isDisabled={safeListingsPage === 1}
                                    >
                                        Previous
                                    </Button>
                                    {Array.from({ length: listingsTotalPages }, (_, i) => i + 1).map((page, index) => (
                                        <Button
                                            key={index}
                                            size="sm"
                                            variant={safeListingsPage === page ? 'primary' : 'outline'}
                                            onClick={() => setListingsPage(page)}
                                        >
                                            {page}
                                        </Button>
                                    ))}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setListingsPage((prev) => Math.min(prev + 1, listingsTotalPages))}
                                        isDisabled={safeListingsPage === listingsTotalPages}
                                    >
                                        Next
                                    </Button>
                                </HStack>
                            </>
                        )}


                    </VStack>
                )}

                {activeTab === 1 && (
                    <VStack align="stretch" px={{ base: 4, sm: 6, md: 8, lg: 12 }} pt={6} spacing={4} maxW="1400px" mx="auto" w="100%">
                        <Button
                            as={Link}
                            to="/my-inspections"
                            size="sm"
                            leftIcon={<ClipboardList size={16} />}
                            bg="white"
                            color="brand.primary"
                            _hover={{ bg: 'whiteAlpha.900' }}
                        >
                            My Inspections
                        </Button>
                        <Text fontSize="lg" fontWeight="600" color="brand.gray.800">
                            Secured Transactions
                        </Text>

                        <VStack align="stretch" spacing={3}>
                            <Box bg="white" p={3} borderRadius="lg" boxShadow="sm">
                                <Flex justify="space-between" align="center" mb={showEscrowFilters ? 3 : 0}>
                                    <Text fontSize="sm" fontWeight="600" color="brand.gray.800">Filters</Text>
                                    <Button size="sm" variant="ghost" onClick={() => setShowEscrowFilters((prev) => !prev)}>
                                        {showEscrowFilters ? 'Hide filters' : 'Show filters'}
                                    </Button>
                                </Flex>

                                {showEscrowFilters && (
                                    <VStack align="stretch" spacing={3}>
                                        <Input
                                            placeholder="Filter by title"
                                            value={escrowTitleFilter}
                                            onChange={(e) => setEscrowTitleFilter(e.target.value)}
                                            maxW="320px"
                                        />
                                        <HStack spacing={2} wrap="wrap">
                                            {escrowStatusOptions.map((status) => (
                                                <Button
                                                    key={status}
                                                    size="sm"
                                                    variant={escrowStatusFilter === status ? 'solid' : 'outline'}
                                                    colorScheme={escrowStatusFilter === status ? 'green' : 'gray'}
                                                    onClick={() => setEscrowStatusFilter(status)}
                                                >
                                                    {status === 'all' ? 'All' : status.replace(/_/g, ' ')} ({escrowStatusCounts[status] ?? 0})
                                                </Button>
                                            ))}
                                        </HStack>
                                    </VStack>
                                )}
                            </Box>

                            <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }} gap={4}>
                                {filteredEscrowTransactions.length === 0 ? (
                                    <Box gridColumn="1 / -1" bg="white" p={6} borderRadius="lg" textAlign="center" color="gray.500">
                                        No escrow transactions match the current filters.
                                    </Box>
                                ) : filteredEscrowTransactions.map((escrow) => {
                                    const id = escrow._id || escrow.id || escrow.transactionId || escrow.reference;
                                    const title = 'Escrow Transaction';
                                    const status = escrow.status || escrow.state || 'unknown';
                                    const rawAmount = escrow.amount || escrow.payment?.amount || escrow.amountPaid || 0;
                                    const amount = Number(rawAmount) * 100 || 0;
                                    const created = new Date(escrow.createdAt || escrow.created_at || escrow.paymentDate || Date.now()).toLocaleString();
                                    const payer = escrow.payer?.name || escrow.payerName || escrow.user?.name || escrow.initiator || 'N/A';
                                    const property = myProperties.find((p) => p._id === escrow.propertyId || p.id === escrow.propertyId) || mockProperties.find((p) => p.id === escrow.propertyId) || {};
                                    const propertyTitle = escrow.title || escrow.propertyTitle || 'Unknown property';

                                    const formatCurrency = (v) => {
                                        const n = Number(v) || 0;
                                        return `₦${(n / 100).toLocaleString()}`;
                                    };

                                    return (
                                        <Box key={id} bg="white" p={4} borderRadius="lg" boxShadow="sm">
                                            <VStack align="stretch" spacing={3}>
                                                <HStack justify="space-between" flexWrap="wrap" rowGap={2}>
                                                    <HStack>
                                                        <Box
                                                            boxSize="60px"
                                                            flexShrink={0}
                                                            borderRadius="md"
                                                            bg="brand.background"
                                                            cursor="pointer"
                                                            onClick={() => openEscrowDetails(escrow)}
                                                        >
                                                            <Image
                                                                src={escrow?.images?.[0]?.url || escrow?.propertyImages?.[0]?.url || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpjDOEMVVmUKWc44itg3SRb8byRB3wlGPCqOL5ETrLKnTGSvGBBNWdOoSY&s=10"}
                                                                objectFit="cover"
                                                                alt="Escrow property image"
                                                                h="100%"
                                                                w="100%"
                                                                borderRadius="md"
                                                            />

                                                        </Box>
                                                        <VStack align="start" spacing={0} cursor="pointer" onClick={() => openEscrowDetails(escrow)}>
                                                            <Text fontSize="sm" fontWeight="600" _hover={{ textDecoration: 'underline' }}>{title}</Text>
                                                            <Text fontSize="xs" color="brand.gray.600">{propertyTitle}</Text>
                                                            {/* <Text fontSize="xs" color="brand.gray.500">{payer}</Text> */}
                                                        </VStack>
                                                    </HStack>
                                                    <VStack align="end">
                                                        <Badge colorScheme={status.toLowerCase() === 'pending' ? 'yellow' : status.toLowerCase() === 'upcoming' ? 'red' : 'green'}>
                                                            {status}
                                                        </Badge>
                                                        <Text fontWeight="700">{formatCurrency(amount)}</Text>
                                                        <Text fontSize="xs" color="brand.gray.600">{created}</Text>
                                                    </VStack>
                                                </HStack>

                                                <HStack justify="space-between" flexWrap="wrap" rowGap={2}>
                                                    <VStack align="start" spacing={0}>
                                                        <Text fontSize="xs" color="brand.gray.600">Ref: {escrow.reference || escrow.txRef || id}</Text>
                                                        {escrow.purpose && <Text fontSize="xs" color="brand.gray.600">Purpose: {escrow.purpose}</Text>}
                                                        {escrow.payoutStatus && <Text fontSize="xs" color="brand.gray.600">Payout: {escrow.payoutStatus}</Text>}
                                                        {escrow.landlordConfirmedHandover && <Text fontSize="xs" color="brand.gray.600">landlord has Confirmed Handover</Text>}
                                                    </VStack>

                                                    <HStack flexWrap="wrap" justify="flex-end" rowGap={2}>
                                                        {(escrow.status !== "released" && escrow.status !== "refunded") && (
                                                            <Menu>
                                                                <MenuButton as={Button} size="sm" variant="outline">
                                                                    Actions
                                                                </MenuButton>
                                                                <MenuList>
                                                                    {escrow.landlordConfirmedHandover && (
                                                                        <MenuItem onClick={() => handleEscrowAction('inspected', escrow)}>
                                                                            I have inspected
                                                                        </MenuItem>
                                                                    )}
                                                                    {//escrow.tenantConfirmedInspection &&
                                                                        escrow.status === "inspection_confirmed" && (
                                                                            <MenuItem onClick={() => handleEscrowAction('release', escrow)}>
                                                                                Release funds
                                                                            </MenuItem>
                                                                        )}
                                                                    <MenuItem onClick={() => handleEscrowAction('refund', escrow)}>Refund me</MenuItem>
                                                                    <MenuItem onClick={() => handleEscrowAction('dispute', escrow)}>Submit dispute</MenuItem>
                                                                </MenuList>
                                                            </Menu>
                                                        )}
                                                        {escrow.status === "released" && (
                                                            <VStack align="end" spacing={0}>
                                                                <Text fontSize="xs" color="brand.gray.600">Released on</Text>
                                                                <Text fontSize="xs" color="brand.gray.600">{new Date(escrow.releasedAt || escrow.updatedAt || Date.now()).toLocaleString()}</Text>
                                                                <VStack align="end" spacing={2}>
                                                                    <DownloadAgreementButton escrowid={escrow._id} />
                                                                    {!escrow.reviewSubmitted && (
                                                                        <DualReviewModal
                                                                            transactionSuccess={false}
                                                                            onSubmit={handleInspected}
                                                                            escrowId={escrow?.escrowId || escrow?._id || escrow?.id || escrow?.tenancyId}
                                                                        />
                                                                    )}
                                                                </VStack>
                                                            </VStack>
                                                            // <Button
                                                            //     size="sm"
                                                            //     onClick={() => downloadAgreement(escrow._id)}
                                                            //     disabled={downloading}
                                                            // >
                                                            //     {downloading ? "Generating..." : "Download Agreement"}
                                                            // </Button>
                                                        )}


                                                        {title.toLowerCase().includes('scheduled') && (
                                                            <Button size="sm" variant="primary" onClick={() => navigate(`/escrow-feedback/${property.id || property._id}`)}>
                                                                Give Feedback
                                                            </Button>
                                                        )}

                                                        {title.toLowerCase().includes('payment') && (
                                                            <HStack spacing={2}>
                                                                <Button size="sm" w="110px" variant="secondary" onClick={() => openPinModal('pay')}>
                                                                    Pay Landlord
                                                                </Button>
                                                                <Button size="sm" w="110px" variant="outline" onClick={() => openPinModal('refund')}>
                                                                    Request refund
                                                                </Button>
                                                            </HStack>
                                                        )}

                                                        {title.toLowerCase().includes('rental') && escrow.rentalAgreementUrl && (
                                                            <Button size="sm" variant="secondary" as={Link} to={escrow.rentalAgreementUrl}>Download Contract</Button>
                                                        )}
                                                    </HStack>
                                                </HStack>
                                            </VStack>
                                        </Box>
                                    );
                                })}
                            </Grid>

                            <HStack justify="center" spacing={2} mt={4} flexWrap="wrap" rowGap={2}>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setTransactionsPage((prev) => Math.max(prev - 1, 1))}
                                    isDisabled={transactionsPage === 1}
                                >
                                    Previous
                                </Button>
                                {Array.from({ length: transactionsTotalPages }, (_, i) => i + 1).map((page, index) => (
                                    <Button
                                        key={index}
                                        size="sm"
                                        variant={transactionsPage === page ? 'primary' : 'outline'}
                                        onClick={() => setTransactionsPage(page)}
                                    >
                                        {page}
                                    </Button>
                                ))}
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setTransactionsPage((prev) => Math.min(prev + 1, transactionsTotalPages))}
                                    isDisabled={transactionsPage === transactionsTotalPages}
                                >
                                    Next
                                </Button>
                            </HStack>
                        </VStack>

                    </VStack>
                )}

                {activeTab === 2 && (
                    <VStack align="stretch" px={{ base: 4, sm: 6, md: 8, lg: 12 }} pt={6} spacing={4} maxW="1400px" mx="auto" w="100%">
                        <Text fontSize="lg" fontWeight="600" color="brand.gray.800">
                            Performance Metrics
                        </Text>

                        <Box bg="white" p={4} borderRadius="lg" boxShadow="sm">
                            <VStack align="stretch" spacing={4}>
                                <HStack justify="space-between">
                                    <Text fontSize="sm" color="brand.gray.600">This Month's Earnings</Text>
                                    <Text fontSize="lg" fontWeight="bold" color="brand.primary">₦2.4M</Text>
                                </HStack>
                                <HStack justify="space-between">
                                    <Text fontSize="sm" color="brand.gray.600">Properties Rented</Text>
                                    <Text fontSize="lg" fontWeight="bold" color="brand.success">8</Text>
                                </HStack>
                                <HStack justify="space-between">
                                    <Text fontSize="sm" color="brand.gray.600">Average Days to Rent</Text>
                                    <Text fontSize="lg" fontWeight="bold" color="brand.accent">12</Text>
                                </HStack>
                                <HStack justify="space-between">
                                    <Text fontSize="sm" color="brand.gray.600">Client Satisfaction</Text>
                                    <Text fontSize="lg" fontWeight="bold" color="brand.warning">96%</Text>
                                </HStack>
                            </VStack>
                        </Box>

                        <Box bg="white" p={4} borderRadius="lg" boxShadow="sm">
                            <HStack justify="space-between" align="center" mb={3}>
                                <Text fontSize="sm" fontWeight="600" color="brand.gray.800">
                                    Recent Reviews
                                </Text>
                                <Text fontSize="xs" color="brand.gray.600">
                                    {reviewSummary.averageRating.toFixed(1)} ★ · {reviewSummary.totalReviews} reviews
                                </Text>
                            </HStack>

                            <VStack align="stretch" spacing={3}>
                                {recentReviews.length > 0 ? (
                                    recentReviews.map((review, index) => {
                                        const author =
                                            review?.tenant?.fullName ||
                                            review?.tenant?.name ||
                                            review?.user?.fullName ||
                                            review?.user?.name ||
                                            `Tenant ${index + 1}`;
                                        const text = review?.review || review?.comment || 'No comment provided.';
                                        const rating = Number(review?.rating || 0);
                                        const rounded = Math.round(rating);

                                        return (
                                            <Box key={review?._id || review?.id || index} bg="brand.gray.50" p={3} borderRadius="md">
                                                <HStack spacing={3} align="start">
                                                    <Avatar
                                                        size="sm"
                                                        name={author}
                                                        src={review?.tenant?.image || review?.user?.image || undefined}
                                                        flexShrink={0}
                                                    />
                                                    <VStack align="start" spacing={0.5} flex={1} minW={0}>
                                                        <Text fontSize="xs" fontWeight="600" noOfLines={1}>
                                                            {author}
                                                        </Text>
                                                        <HStack spacing={0.5}>
                                                            {Array.from({ length: 5 }, (_, starIndex) => (
                                                                <Icon
                                                                    key={starIndex}
                                                                    as={FiStar}
                                                                    boxSize={2.5}
                                                                    color={starIndex < rounded ? 'yellow.400' : 'brand.gray.300'}
                                                                    fill={starIndex < rounded ? 'currentColor' : 'none'}
                                                                />
                                                            ))}
                                                        </HStack>
                                                        <Text fontSize="xs" color="brand.gray.600" noOfLines={2}>
                                                            {text}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                            </Box>
                                        );
                                    })
                                ) : (
                                    <Text fontSize="xs" color="brand.gray.600">
                                        No reviews yet.
                                    </Text>
                                )}
                            </VStack>
                            <Button
                                size="xs"
                                variant="link"
                                colorScheme="teal"
                                mt={2}
                                onClick={() => navigate(`/landlord-reviews/${user?._id || user?.id || user?.userId}`)}
                            >
                                View all reviews
                            </Button>
                        </Box>
                    </VStack>
                )}
            </VStack>

            <Modal isOpen={isPinOpen} onClose={onClosePin} isCentered>
                <ModalOverlay />
                <ModalContent borderRadius="2xl" overflow="hidden" mx={4}>
                    <ModalHeader>Enter Transaction PIN</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody pb={6}>
                        <VStack spacing={4} align="stretch">
                            <Text fontSize="sm" color="brand.gray.700">
                                Enter your 4-digit transaction PIN to confirm {transactionAction === 'refund' ? 'your refund request' : 'payment to the landlord'}.
                            </Text>
                            <HStack spacing={3} justify="center">
                                <PinInput size="lg" onComplete={(value) => setTransactionPin(value)}>
                                    <PinInputField
                                        bg="white"
                                        borderColor="brand.gray.300"
                                        _focus={{ borderColor: 'brand.primary', boxShadow: '0 0 0 1px #00695C' }}
                                        fontSize="2xl"
                                        h="56px"
                                        w="48px"
                                    />
                                    <PinInputField
                                        bg="white"
                                        borderColor="brand.gray.300"
                                        _focus={{ borderColor: 'brand.primary', boxShadow: '0 0 0 1px #00695C' }}
                                        fontSize="2xl"
                                        h="56px"
                                        w="48px"
                                    />
                                    <PinInputField
                                        bg="white"
                                        borderColor="brand.gray.300"
                                        _focus={{ borderColor: 'brand.primary', boxShadow: '0 0 0 1px #00695C' }}
                                        fontSize="2xl"
                                        h="56px"
                                        w="48px"
                                    />
                                    <PinInputField
                                        bg="white"
                                        borderColor="brand.gray.300"
                                        _focus={{ borderColor: 'brand.primary', boxShadow: '0 0 0 1px #00695C' }}
                                        fontSize="2xl"
                                        h="56px"
                                        w="48px"
                                    />
                                </PinInput>
                            </HStack>
                            {/* <Input
                                type="password"
                                placeholder="Enter PIN"
                                value={transactionPin}
                                maxLength={6}
                                onChange={(e) => setTransactionPin(e.target.value)}
                            /> */}
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <Button
                            w="100%"
                            variant="primary"
                            size="lg"
                            onClick={handlePinSubmit}
                        >
                            Confirm PIN
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <Modal isOpen={isReleaseOpen} onClose={() => { onCloseRelease(); setSelectedEscrowAction(null); setSettlementAccount(null); setReleaseCode(''); setAuthCode(''); }} isCentered>
                <ModalOverlay />
                <ModalContent borderRadius="2xl" overflow="hidden" mx={4}>
                    <ModalHeader>Release Funds</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody pb={6}>
                        <VStack spacing={4} align="stretch">
                            <Text fontSize="sm" color="brand.gray.700">
                                <Text as="span" display="block" fontWeight="bold">Ensure you have inspected the property first.</Text>
                                Review the payout recipient below before confirming the release.
                            </Text>

                            {settlementLoading ? (
                                <HStack justify="center" py={3}>
                                    <Spinner size="sm" />
                                    <Text fontSize="sm" color="brand.gray.600">Loading payout details...</Text>
                                </HStack>
                            ) : settlementAccount ? (
                                <Box bg="brand.background" p={4} borderRadius="lg" border="1px solid" borderColor="brand.success">
                                    <VStack align="stretch" spacing={3}>
                                        <Box>
                                            <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" color="brand.gray.500">Recipient</Text>
                                            <Text fontSize="lg" fontWeight="700" color="brand.gray.800">{settlementAccount?.actualLandlord?.fullName || 'Landlord'}</Text>
                                            <Text fontSize="sm" color="brand.gray.600">{settlementAccount?.actualLandlord?.ownershipType || 'owner'}</Text>
                                        </Box>

                                        <Box>
                                            <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" color="brand.gray.500">Bank details</Text>
                                            <Text fontSize="sm" fontWeight="600" color="brand.gray.800">
                                                {getBankName(settlementAccount?.actualLandlord?.bankCode || settlementAccount?.actualLandlord?.bank_code) || settlementAccount?.actualLandlord?.bankName || 'Bank not provided'}
                                            </Text>
                                            <Text fontSize="sm" color="brand.gray.700">Account name: {settlementAccount?.actualLandlord?.accountName || 'N/A'}</Text>
                                            <Text fontSize="sm" color="brand.gray.700">Account number: {settlementAccount?.actualLandlord?.accountNumber || 'N/A'}</Text>
                                        </Box>

                                        {Array.isArray(settlementAccount?.transfers) && settlementAccount.transfers.length > 0 && (
                                            <Box>
                                                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" color="brand.gray.500" mb={2}>Transfer(s)</Text>
                                                <VStack align="stretch" spacing={2}>
                                                    {settlementAccount.transfers.map((transfer, index) => (
                                                        <Box key={`${transfer?.accountNumber || index}-${index}`} bg="white" borderRadius="md" p={3} border="1px solid" borderColor="brand.gray.200">
                                                            <HStack justify="space-between">
                                                                <Text fontSize="sm" fontWeight="600">{transfer?.recipientType || 'recipient'}</Text>
                                                                <Badge colorScheme={transfer?.status === 'success' ? 'green' : 'yellow'}>{transfer?.status || 'pending'}</Badge>
                                                            </HStack>
                                                            <Text fontSize="sm" color="brand.gray.700">{transfer?.accountName || 'N/A'} • {transfer?.accountNumber || 'N/A'}</Text>
                                                            <Text fontSize="sm" fontWeight="600" color="brand.primary">₦{Number(transfer?.amount || 0).toLocaleString()}</Text>
                                                        </Box>
                                                    ))}
                                                </VStack>
                                            </Box>
                                        )}

                                        {settlementAccount?.payoutBreakdown && (
                                            <Box>
                                                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" color="brand.gray.500" mb={2}>Payout breakdown</Text>
                                                <VStack align="stretch" spacing={1}>
                                                    <HStack justify="space-between">
                                                        <Text fontSize="sm" color="brand.gray.700">Landlord receives</Text>
                                                        <Text fontSize="sm" fontWeight="600" color="brand.gray.800">₦{Number(settlementAccount.payoutBreakdown.landlordReceives || 0).toLocaleString()}</Text>
                                                    </HStack>
                                                    <HStack justify="space-between">
                                                        <Text fontSize="sm" color="brand.gray.700">Platform fee</Text>
                                                        <Text fontSize="sm" fontWeight="600" color="brand.gray.800">₦{Number(settlementAccount.payoutBreakdown.platformFee || 0).toLocaleString()}</Text>
                                                    </HStack>
                                                </VStack>
                                            </Box>
                                        )}
                                    </VStack>
                                </Box>
                            ) : (
                                <Text fontSize="sm" color="brand.gray.600">No payout recipient details are available for this escrow.</Text>
                            )}

                            <Input
                                placeholder="Enter release code"
                                value={releaseCode}
                                onChange={(e) => setReleaseCode(e.target.value)}
                            />

                            <Text fontSize="sm" color="brand.gray.700">Enter google authenticator code</Text>
                            <HStack>
                                <PinInput
                                    otp
                                    value={authCode}
                                    onChange={(value) => setAuthCode(value)}
                                    focusBorderColor="teal.500"
                                >
                                    <PinInputField />
                                    <PinInputField />
                                    <PinInputField />
                                    <PinInputField />
                                    <PinInputField />
                                    <PinInputField />
                                </PinInput>
                            </HStack>

                            {selectedEscrowAction && (
                                <Text fontSize="xs" color="brand.gray.600">Ref: {selectedEscrowAction.reference || selectedEscrowAction._id || selectedEscrowAction.id}</Text>
                            )}
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <Button mr={3} variant="ghost" onClick={() => { onCloseRelease(); setSelectedEscrowAction(null); setSettlementAccount(null); setReleaseCode(''); setAuthCode(''); }}>
                            Cancel
                        </Button>
                        <Button
                            colorScheme="teal"
                            isLoading={releasing}
                            onClick={async () => {
                                if (!releaseCode || releaseCode.trim().length === 0) {
                                    toast({
                                        title: "Release Funds",
                                        description: "Enter release code",
                                        status: "warning",
                                        duration: 5000,
                                        isClosable: true,
                                    });
                                    return;
                                }

                                if (!authCode || authCode.trim().length < 6) {
                                    toast({
                                        title: "Release Funds",
                                        description: "Enter authenticator code",
                                        status: "warning",
                                        duration: 5000,
                                        isClosable: true,
                                    });
                                    return;
                                }

                                setReleasing(true);
                                try {
                                    console.log(selectedEscrowAction, "authcode is:", authCode);

                                    const res = await releaseFunds(selectedEscrowAction._id, releaseCode, authCode);
                                    console.log("Submitting release code", res);

                                    toast({
                                        title: "Release Funds",
                                        description: res?.data?.message || "Release code submitted successfully",
                                        status: "success",
                                        duration: 5000,
                                        isClosable: true,
                                    });

                                    onCloseRelease();
                                    setSelectedEscrowAction(null);
                                    setSettlementAccount(null);
                                    setReleaseCode("");
                                    setAuthCode("");
                                    setEscrowTransactions((prev) =>
                                        prev.map((item) =>
                                            item._id === selectedEscrowAction._id
                                                ? { ...item, status: "released" }
                                                : item
                                        )
                                    );
                                } catch (err) {
                                    console.log("Failed to submit release code", err);
                                    toast({
                                        title: "Release Funds",
                                        description: err?.response?.data?.message || "Failed to submit release code",
                                        status: "error",
                                        duration: 5000,
                                        isClosable: true,
                                    });
                                } finally {
                                    setReleasing(false);
                                }
                            }}

                        >
                            Submit
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <Modal isOpen={isRefundOpen} onClose={() => { onCloseRefund(); setSelectedEscrowAction(null); setRefundReason(''); setRefundAuthCode(''); }} isCentered>
                <ModalOverlay />
                <ModalContent borderRadius="2xl" overflow="hidden" mx={4}>
                    <ModalHeader>Request Refund</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody pb={6}>
                        <VStack spacing={4} align="stretch">
                            <FormControl>
                                <FormLabel>Reason for refund</FormLabel>
                                <Input placeholder="Describe why you want a refund" value={refundReason} onChange={(e) => setRefundReason(e.target.value)} />
                            </FormControl>

                            <FormControl>
                                <FormLabel>Authenticator code</FormLabel>
                                <Input placeholder="Enter authenticator code" value={refundAuthCode} onChange={(e) => setRefundAuthCode(e.target.value)} />
                            </FormControl>

                            {selectedEscrowAction && (
                                <Text fontSize="xs" color="brand.gray.600">Ref: {selectedEscrowAction.reference || selectedEscrowAction._id || selectedEscrowAction.id}</Text>
                            )}
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <Button mr={3} variant="ghost" onClick={() => { onCloseRefund(); setSelectedEscrowAction(null); setRefundReason(''); setRefundAuthCode(''); }}>
                            Cancel
                        </Button>
                        <Button colorScheme="teal" isLoading={refunding} onClick={submitRefund}>
                            Submit Refund
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <PropertyDetailsModal
                isOpen={isDetailOpen}
                onClose={() => { onCloseDetails(); setSelectedPropertyDetails(null); }}
                property={selectedPropertyDetails}
            />

            <EscrowDetailsModal
                isOpen={isEscrowDetailOpen}
                onClose={() => { onCloseEscrowDetails(); setSelectedEscrowDetails(null); }}
                escrow={selectedEscrowDetails}
            />

            <Navbar active="dashboard" />
        </Box>
    );
}