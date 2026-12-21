import React from 'react';
import {
  Box,
  Button,
  Container,
  Heading,
  HStack,
  Text,
  VStack,
} from '@chakra-ui/react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const termsSections = [
  {
    title: '1. Acceptance of Terms',
    body: 'By creating an account or using RentGidi, you agree to these Terms of Service and our Privacy Policy. If you do not agree, please do not use the platform.',
  },
  {
    title: '2. Account Eligibility',
    body: 'You must provide accurate registration information and keep it current. You are responsible for safeguarding your password and for activity performed through your account.',
  },
  {
    title: '3. Listings and Transactions',
    body: 'Landlords and agents must provide truthful property information and are responsible for inspections, agreements, rent, and handover. RentGidi is not a party to agreements between users unless explicitly stated.',
  },
  {
    title: '4. Payments and Refunds',
    body: 'Fees may apply for inspections or other platform services. Any applicable refund, inspection fee, or payment condition will be shown before you confirm a transaction.',
  },
  {
    title: '5. Prohibited Conduct',
    body: 'Users may not misuse the platform, impersonate another person, submit fraudulent listings or documents, evade fees, harass other users, or attempt to compromise platform security.',
  },
  {
    title: '6. Suspension and Termination',
    body: 'RentGidi may restrict or terminate access where required to protect users, comply with law, investigate suspected misconduct, or maintain platform integrity.',
  },
  {
    title: '7. Changes to These Terms',
    body: 'We may update these terms as the platform evolves. Material changes will be made available here, and continued use of RentGidi may constitute acceptance of the revised terms.',
  },
];

const privacySections = [
  {
    title: '1. Information We Collect',
    body: 'We collect account details such as your name, email address, phone number, identity and property information you submit, transaction records, and basic usage data needed to operate and secure RentGidi.',
  },
  {
    title: '2. How We Use Information',
    body: 'We use personal information to create accounts, verify users, facilitate listings and inspections, process payments, provide support, prevent fraud, improve our services, and comply with legal obligations.',
  },
  {
    title: '3. Information Sharing',
    body: 'We may share relevant information with counterparties involved in a listing or transaction, trusted service providers, and authorities where required by law or necessary to investigate abuse and protect users.',
  },
  {
    title: '4. Data Security',
    body: 'We use reasonable administrative and technical safeguards to protect information. No system is completely secure, so users should also keep account credentials private and report suspicious activity.',
  },
  {
    title: '5. Data Retention',
    body: 'We retain information only as long as reasonably necessary for account operation, transaction records, security, disputes, legal compliance, and legitimate business requirements.',
  },
  {
    title: '6. Your Choices',
    body: 'You may request account, profile, or privacy information updates where supported. Some information may remain necessary for security, legal, transaction, or fraud-prevention purposes.',
  },
  {
    title: '7. Contact Us',
    body: 'For questions or requests relating to these policies, contact the RentGidi support team through the support page or the contact details provided in the application.',
  },
];

export default function TermsAndPrivacy({ initialSection }) {
  const location = useLocation();
  const isPrivacy = initialSection === 'privacy' || location.pathname === '/privacy-policy';
  const sections = isPrivacy ? privacySections : termsSections;

  return (
    <Box minH="100vh" bg="brand.background" py={{ base: 6, md: 10 }}>
      <Container maxW="760px">
        <HStack mb={6} justify="space-between" align="center">
          <Button
            as={Link}
            to="/signup"
            leftIcon={<ArrowLeft size={18} />}
            variant="ghost"
            color="brand.primary"
            px={0}
          >
            Back
          </Button>
          <HStack spacing={2} color="brand.primary">
            <ShieldCheck size={20} />
            <Text fontWeight="700" fontSize="sm">RentGidi</Text>
          </HStack>
        </HStack>

        <Box bg="white" borderRadius="2xl" p={{ base: 5, md: 8 }} boxShadow="lg">
          <HStack
            mb={7}
            p={1}
            borderRadius="lg"
            bg="brand.gray.100"
            spacing={1}
          >
            <Button
              as={Link}
              to="/terms"
              flex={1}
              size="md"
              variant={!isPrivacy ? 'primary' : 'ghost'}
              color={!isPrivacy ? 'white' : 'brand.gray.700'}
            >
              Terms
            </Button>
            <Button
              as={Link}
              to="/privacy-policy"
              flex={1}
              size="md"
              variant={isPrivacy ? 'primary' : 'ghost'}
              color={isPrivacy ? 'white' : 'brand.gray.700'}
            >
              Privacy Policy
            </Button>
          </HStack>

          <VStack align="stretch" spacing={2} mb={8}>
            <Text fontSize="sm" color="brand.gray.500" textTransform="uppercase" fontWeight="700">
              Legal
            </Text>
            <Heading size="xl" color="brand.primary">
              {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
            </Heading>
            <Text color="brand.gray.600" fontSize="sm">
              Last updated: November 23, 2026
            </Text>
          </VStack>

          <VStack align="stretch" spacing={7}>
            {sections.map((section) => (
              <Box key={section.title}>
                <Heading as="h2" size="sm" color="brand.gray.900" mb={2}>
                  {section.title}
                </Heading>
                <Text color="brand.gray.700" lineHeight="tall" fontSize={{ base: 'sm', md: 'md' }}>
                  {section.body}
                </Text>
              </Box>
            ))}
          </VStack>
        </Box>
      </Container>
    </Box>
  );
}
