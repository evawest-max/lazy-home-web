import { Box, Button, VStack, Text, Heading, HStack, Divider, useToast } from '@chakra-ui/react';
import { Mail, ShieldCheck, RefreshCw, Lock } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import { GoogleLogin } from '@react-oauth/google';
import { googleSignIn } from '../../../api';
import { useEffect, useRef, useState } from 'react';

export default function Login({ onLogin }) {
  const { state } = useLocation();
  const toast = useToast();

  const googleBoxRef = useRef(null);
  const [googleWidth, setGoogleWidth] = useState(350);

  useEffect(() => {
    if (!googleBoxRef.current) return;

    const updateWidth = () => {
      const w = googleBoxRef.current.offsetWidth;
      // Google caps at 400, min is 200
      setGoogleWidth(Math.min(400, Math.max(200, w)));
    };

    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(googleBoxRef.current);
    return () => observer.disconnect();
  }, []);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const idToken = credentialResponse.credential;
      const { data } = await googleSignIn(idToken);
      localStorage.setItem('token', data.accessToken);
      onLogin(data.data.user);
    } catch (err) {
      toast({
        title: 'Google Sign-In Failed',
        description: err?.response?.data?.message || 'An error occurred during Google Sign-In.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const handleGoogleError = () => {
    toast({
      title: 'Google Sign-In Failed',
      description: 'Please try again.',
      status: 'error',
      duration: 5000,
      isClosable: true,
    });
  };

  return (
    <Box minH="100vh" bg="brand.background" px={6} py={12}>
      <VStack spacing={8} maxW="400px" mx="auto">
        <VStack spacing={3} textAlign="center">
          <Heading fontSize="3xl" color="brand.primary">
            Welcome Back
          </Heading>
          {state?.email && (
            <Text color="brand.gray.600" fontSize="sm" textAlign="center" px={4}>
              We sent a code to{' '}
              <Text as="span" fontWeight="bold" color="green.600">{state.email}</Text>
              . Check your inbox.
            </Text>
          )}
          <Text color="brand.gray.600">
            Sign in to continue your rental journey with RentGidi
          </Text>
        </VStack>

        <Box bg="white" borderRadius="xl" p={5} boxShadow="md" w="100%">
          <VStack spacing={4}>
            <HStack spacing={2} bg="brand.success" py={2} px={4} borderRadius="lg" w="100%" justify="center">
              <ShieldCheck size={18} color="white" />
              <Text fontSize="sm" fontWeight="bold" color="white">
                100% SAFE & PROTECTED
              </Text>
            </HStack>

            <HStack spacing={3} justify="space-between" w="100%">
              <HStack spacing={2} flex={1}>
                <RefreshCw size={16} color="#2E7D32" />
                <Text fontSize="xs" color="brand.gray.700">Full refund guarantee</Text>
              </HStack>
              <HStack spacing={2} flex={1}>
                <Lock size={16} color="#2E7D32" />
                <Text fontSize="xs" color="brand.gray.700">RentGidi protected</Text>
              </HStack>
            </HStack>
          </VStack>
        </Box>

        <VStack spacing={4} w="100%">
          <Box
            ref={googleBoxRef}
            w="100%"
            border="2px solid"
            borderColor="green.700"
            borderRadius="md"
            overflow="hidden"
            sx={{
              "& > div": {
                width: "100% !important",
                display: "flex",
                justifyContent: "center",
              },
            }}
          >
            <GoogleLogin
              theme="outline"
              size="large"
              shape="rectangular"
              text="continue_with"
              width={googleWidth}
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
            />
          </Box>

          <Link to="/login-form" style={{ width: '100%' }}>
            <Button
              w="100%"
              variant="secondary"
              leftIcon={<Mail size={20} />}
              size="sm"
              justifyContent="flex-start"
              gap="20%"
              h="40px"
              color="gray.600"
              borderRadius="md"
              _hover={{ bg: 'brand.gray.100' }}
            >
              Continue with Email/Password
            </Button>
          </Link>
        </VStack>

        <HStack w="100%">
          <Divider />
          <Text fontSize="sm" color="brand.gray.500" whiteSpace="nowrap" px={2}>
            OR
          </Text>
          <Divider />
        </HStack>

        <Link to="/signup" style={{ width: '100%' }}>
          <Button w="100%" variant="primary" size="lg">
            Create New Account
          </Button>
        </Link>

        <Text fontSize="xs" color="brand.gray.500" textAlign="center">
          By continuing, you agree to{' '}
          <Link to="/terms" style={{ color: '#00695C', textDecoration: 'underline' }}>
            RentGidi Terms
          </Link>{' '}
          and{' '}
          <Link to="/privacy-policy" style={{ color: '#00695C', textDecoration: 'underline' }}>
            Privacy Policy
          </Link>
        </Text>
      </VStack>

      <Navbar active="login" />
    </Box>
  );
}