import {
  Box,
  VStack,
  HStack,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  IconButton,
  Grid,
  Text,
  Badge,
  Flex,
  Heading,
  Button,
  Icon,
  Avatar,
  Image,
} from '@chakra-ui/react';
import { Search, MapPin, SlidersHorizontal, Home, User, FileText, ShieldCheck, Bell, AlertCircle } from 'lucide-react';
import PropertyCard from './PropertyCard';
import TrustBanner from './TrustBanner';
import TestimonialCard from './TestimonialCard';
import BeforeAfter from './BeforeAfter';
import Navbar from './Navbar';
import { testimonials } from './mockData';
import FilterSearch from './FilterSearch';
import { useEffect, useState } from 'react';
import { getAllProperties, getAppReviews, getFeaturedProperties, getUnreadCount } from '../../../api';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo2.png';

export default function HomeScreen({ user }) {
  const [properties, setProperties] = useState([]);
  const [appReviews, setAppReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({ averageRating: 0, totalReviews: 0 });
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState("0")

  const fetchUnreadCount = async () => {
    console.log("counting unread")
    try {
      const response = await getUnreadCount();
      const count = response?.data?.data?.count ?? response?.data?.count ?? response?.data ?? 0;
      setUnreadNotificationsCount(Number(count) || 0);
      // console.log("count", count)
    } catch (error) {
      console.error('Failed to fetch unread notifications count:', error);
      setUnreadNotificationsCount(0);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchProperties = async () => {
      try {
        setLoading(true);
        const response = await getFeaturedProperties();
        const items = response?.data?.data?.properties || response?.data?.properties || [];
        console.log("featured properties:", response);

        const normalized = (Array.isArray(items) ? items : []).slice(0, 4).map((property) => ({
          ...property,
          _id: property._id || property.id,
          title: property.title || property.propertyType || 'Property',
          rentAmount: property.rentAmount ?? property.price ?? property.monthlyRent ?? property.annualRent ?? 0,
          bedrooms: property.bedrooms ?? property.bedCount ?? property.rooms ?? 0,
          bathrooms: property.bathrooms ?? property.bathCount ?? 0,
          media: property.media || { images: property.images || property.gallery || [] },
          address: property.address || property.location || { area: '', state: '' },
        }));

        if (isMounted) {
          setProperties(normalized);
        }
      } catch (error) {
        console.error('Failed to fetch properties:', error);
        if (isMounted) {
          setProperties([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const fetchAppReviewsData = async () => {
      try {
        const response = await getAppReviews();
        const payload = response?.data?.data || response?.data || {};
        const reviews = Array.isArray(payload.reviews) ? payload.reviews : [];
        const summary = payload.summary || {};

        if (isMounted) {
          setAppReviews(reviews);
          setReviewSummary({
            averageRating: Number(summary.averageRating ?? 0),
            totalReviews: Number(summary.totalReviews ?? payload.pagination?.total ?? reviews.length ?? 0),
          });
        }
      } catch (error) {
        console.error('Failed to fetch app reviews:', error);
        if (isMounted) {
          setAppReviews([]);
          setReviewSummary({ averageRating: 0, totalReviews: 0 });
        }
      }
    };

    fetchProperties();
    fetchAppReviewsData();
    user && fetchUnreadCount()
    return () => {
      isMounted = false;
    };
  }, []);

  const displayedTestimonials = showAllReviews ? appReviews : appReviews.slice(0, 3);
  return (
    <Box minH="100vh" bg="brand.background" pb="80px">
      <VStack spacing={0} align="stretch">
        <Box bg="brand.primary" px={{ base: 4, sm: 6, md: 8, lg: 12 }} pt={{ base: 10, md: 12 }} pb={4}>
          <VStack spacing={4} align="stretch">
            <HStack justify="space-between" mb={4}>
              <VStack align="start" spacing={0}>
                {/* <Text fontSize="2xl" fontWeight="bold" color="white">
                  RentGidi
                </Text> */}
                <Image src={logo} alt="RentGidi Logo" w={{ base: "80px", sm: "100px", md: "150px" }} />
                {user && <Text fontSize="xs" color="whiteAlpha.800">
                  Welcome back, {user.fullName.split(' ')[0]}!
                </Text>}
              </VStack>
              <HStack spacing={3} align="center">
                {user && 
                // Number(unreadNotificationsCount) > 0 && 
                (
                  <Link to="/notifications">
                    <Box position="relative" display="flex" alignItems="center" justifyContent="center">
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
                )}
                {user && <Avatar
                  size="md"
                  name={user.fullName || "John Adeyemi"}
                  src={user.image || "https://images.unsplash.com/photo-1740252117044-2af197eea287?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"}
                  cursor="pointer"
                />}
              </HStack>
            </HStack>
            
            <HStack spacing={2} justify="center" bg="whiteAlpha.200" py={2} px={3} borderRadius="full">
              <ShieldCheck size={16} color="white" />
              <Text fontSize="xs" color="white" fontWeight="600">
                PAY SAFELY WITH RENTGIDI
              </Text>
            </HStack>

            <Text fontSize="2xl" fontWeight="bold" color="white" textAlign="center">
              Rent & manage properties in Nigeria seamlessly.
            </Text>

            {/* <InputGroup size="lg">
              <InputLeftElement pointerEvents="none">
                <Search color="gray" size={20} />
              </InputLeftElement>
              <Input
                bg="white"
                placeholder="Search properties..."
                _placeholder={{ color: 'brand.gray.500' }}
              />
            </InputGroup>

            <HStack spacing={3}>
              <Select
                bg="white"
                placeholder="Location"
                icon={<MapPin size={18} />}
                flex={1}
              >
                <option>Lekki, Lagos</option>
                <option>Victoria Island, Lagos</option>
                <option>Ikoyi, Lagos</option>
                <option>Surulere, Lagos</option>
              </Select>

              
            <FilterSearch setProperties={setProperties} /> */}
            {/* </HStack> */}
          </VStack>
        </Box>

        <TrustBanner />

        <Box bg="brand.success" align="stretch" px={{ base: 4, sm: 6, md: 8, lg: 12 }} pt={6}  maxW="1400px" mx="auto" w="100%">
          <VStack spacing={2}>
            <Text fontSize="sm" fontWeight="bold" color="white" textAlign="center">
              🛡️ ZERO RISK GUARANTEE
            </Text>
            <Text fontSize="xs" color="whiteAlpha.900" textAlign="center">
              You get 100% refund if property doesn't match listing.
            </Text>
          </VStack>
        </Box>

        <VStack align="stretch" px={{ base: 4, sm: 6, md: 8, lg: 12 }} pt={6} spacing={4} maxW="1400px" mx="auto" w="100%">
          <BeforeAfter />
        </VStack>

        <VStack align="stretch" px={{ base: 4, sm: 6, md: 8, lg: 12 }} pt={6} spacing={4} maxW="1400px" mx="auto" w="100%">
          <HStack justify="space-between" align="center">
            <Text fontSize="lg" fontWeight="600" color="brand.gray.800">
              What Renters Say About RentGidi
            </Text>
            <Text fontSize="sm" color="brand.gray.600">
              {reviewSummary.averageRating.toFixed(1)} ★ · {reviewSummary.totalReviews} reviews
            </Text>
          </HStack>

          <VStack spacing={3} align="stretch">
            {displayedTestimonials.length > 0 ? displayedTestimonials.map((review, index) => (
              <TestimonialCard
                key={review?._id || review?.id || index}
                testimonial={{
                  name: review?.user?.fullName || review?.user?.name || `Renter ${index + 1}`,
                  location: review?.user?.location || 'Verified renter',
                  text: review?.review || review?.comment || 'Great experience.',
                  rating: Number(review?.rating || 0),
                }}
              />
            )) : (
              <Text fontSize="sm" color="brand.gray.600">
                No app reviews yet.
              </Text>
            )}
          </VStack>

          {appReviews.length > 3 && (
            <Button
              size="sm"
              variant="outline"
              color="brand.primary"
              borderColor="brand.primary"
              onClick={() => setShowAllReviews((prev) => !prev)}
            >
              {showAllReviews ? 'Show less' : 'View more'}
            </Button>
          )}

          {appReviews.length > 0 && (
            <Button as={Link} to="/app-reviews" variant="outline" color="brand.primary" borderColor="brand.primary">
              View all
            </Button>
          )}
        </VStack>

        <VStack align="stretch" px={{ base: 4, sm: 6, md: 8, lg: 12 }} pt={6} spacing={4} maxW="1400px" mx="auto" w="100%">
          <HStack justify="space-between" align="center">
            <Text fontSize="lg" fontWeight="600" color="brand.gray.800">
              Featured Properties
            </Text>
            <Badge bg="brand.success" color="white" fontSize="xs" px={3} py={1}>
              All RentGidi Protected
            </Badge>
          </HStack>

          {loading ? (
            <Text fontSize="sm" color="brand.gray.600">
              Loading featured properties...
            </Text>
          ) : properties.length > 0 ? (
            <Grid templateColumns={{ sm: "repeat(1, 1fr)", md: "repeat(2, 1fr)" }} gap={4}>
              {properties.map((property) => (
                <PropertyCard key={property._id || property.id} property={property} />
              ))}
            </Grid>
          ) : (
            <Text fontSize="sm" color="brand.gray.600">
              No featured properties available right now.
            </Text>
          )}


          <Button
            as="a"
            href="/property-listings"
            variant="outline"
            color="brand.primary"
            borderColor="brand.primary"
            _hover={{ bg: 'brand.primary', color: 'white' }}
          >
            View All Properties
          </Button>
        </VStack>

        <Box bg="white" mx={{ base: 4, sm: 6, md: 8, lg: 12 }} my={{ base: 4, sm: 6, md: 8, lg: 12 }} p={{ base: 4, sm: 6, md: 8, lg: 12 }} borderRadius="xl" boxShadow="sm">
          <VStack spacing={4}>
            <Text fontSize="md" fontWeight="bold" color="brand.primary" textAlign="center">
              Why Choose RentGidi?
            </Text>

            <VStack spacing={3} w="100%">
              <HStack spacing={3} bg="brand.background" p={4} borderRadius="lg" w="100%">
                <Text fontSize="2xl">🛡️</Text>
                <VStack align="start" spacing={0} flex={1}>
                  <Text fontSize="sm" fontWeight="600">Zero Fraud Risk</Text>
                  <Text fontSize="xs" color="brand.gray.600">RentGidi SafePay holds your funds securely until you confirm move-in</Text>
                </VStack>
              </HStack>

              <HStack spacing={3} bg="brand.background" p={4} borderRadius="lg" w="100%">
                <Text fontSize="2xl">✅</Text>
                <VStack align="start" spacing={0} flex={1}>
                  <Text fontSize="sm" fontWeight="600">Verified Properties</Text>
                  <Text fontSize="xs" color="brand.gray.600">All listings checked and agent KYC verified</Text>
                </VStack>
              </HStack>

              <HStack spacing={3} bg="brand.background" p={4} borderRadius="lg" w="100%">
                <Text fontSize="2xl">💰</Text>
                <VStack align="start" spacing={0} flex={1}>
                  <Text fontSize="sm" fontWeight="600">Money-Back Guarantee</Text>
                  <Text fontSize="xs" color="brand.gray.600">Full instant refund if house doesn't match</Text>
                </VStack>
              </HStack>
            </VStack>
          </VStack>
        </Box>
      </VStack>

      <Navbar active="home" />
    </Box>
  );
}
