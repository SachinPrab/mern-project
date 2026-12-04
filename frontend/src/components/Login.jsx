import {
  Box,
  Button,
  Container,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Input,
  PinInput,
  PinInputField,
  Stack,
  Text,
  useColorModeValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgotPassword, loginUser, resetPassword, verifyMfa } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Login() {
  // Views: "login" | "mfa" | "forgot" | "reset"
  const [view, setView] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { setIsAuthenticated, setUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const cardBg = useColorModeValue("white", "gray.800");

  // 1. Standard Login Submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return toast({ title: "Please fill in all fields", status: "error", duration: 3000, isClosable: true });
    }

    setLoading(true);
    try {
      const data = await loginUser({ email, password });

      if (data.mfaRequired) {
        setOtp("");
        setView("mfa");
        toast({
          title: "Verification Required",
          description: data.message,
          status: "info",
          duration: 4000,
          isClosable: true,
        });
      } else {
        setIsAuthenticated(true);
        setUser(data.user);
        toast({ title: "Login successful", status: "success", duration: 3000, isClosable: true });
        navigate("/");
      }
    } catch (error) {
      toast({ title: "Error", description: error.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  // 2. MFA OTP Submit
  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      return toast({ title: "Enter the 6-digit code", status: "warning", duration: 3000, isClosable: true });
    }

    setLoading(true);
    try {
      const data = await verifyMfa({ email, otp });
      setIsAuthenticated(true);
      setUser(data.user);
      toast({ title: "Verified & Logged In", status: "success", duration: 3000, isClosable: true });
      navigate("/");
    } catch (error) {
      toast({ title: "Verification Failed", description: error.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  // 3. Forgot Password - Request OTP
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      return toast({ title: "Enter your account email", status: "warning", duration: 3000, isClosable: true });
    }

    setLoading(true);
    try {
      const data = await forgotPassword(email);
      setOtp("");
      setView("reset");
      toast({ title: "Check your email", description: data.message, status: "info", duration: 4000, isClosable: true });
    } catch (error) {
      toast({ title: "Error", description: error.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  // 4. Reset Password - Verify OTP & Set New Password
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 6 || !newPassword) {
      return toast({ title: "Enter the 6-digit code and new password", status: "warning", duration: 3000, isClosable: true });
    }

    setLoading(true);
    try {
      const data = await resetPassword({ email, otp, newPassword });
      toast({ title: "Password Updated", description: data.message, status: "success", duration: 4000, isClosable: true });
      setPassword("");
      setNewPassword("");
      setOtp("");
      setView("login");
    } catch (error) {
      toast({ title: "Reset Failed", description: error.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxW="container.sm" py={8}>
      <VStack spacing={6}>
        <Heading>
          {view === "login" && "Login"}
          {view === "mfa" && "Two-Factor Verification"}
          {view === "forgot" && "Forgot Password"}
          {view === "reset" && "Reset Password"}
        </Heading>

        <Box w="full" p={8} bg={cardBg} borderWidth={1} borderRadius={8} boxShadow="lg">
          {/* VIEW 1: STANDARD LOGIN */}
          {view === "login" && (
            <form onSubmit={handleLoginSubmit}>
              <Stack spacing={4}>
                <FormControl isRequired>
                  <FormLabel>Email</FormLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </FormControl>
                <FormControl isRequired>
                  <Flex justify="space-between" align="center">
                    <FormLabel mb={1}>Password</FormLabel>
                    <Text
                      fontSize="sm"
                      color="blue.500"
                      cursor="pointer"
                      _hover={{ textDecoration: "underline" }}
                      onClick={() => setView("forgot")}
                    >
                      Forgot password?
                    </Text>
                  </Flex>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </FormControl>
                <Button type="submit" colorScheme="blue" width="full" isLoading={loading}>
                  Login
                </Button>
              </Stack>
            </form>
          )}

          {/* VIEW 2: MFA OTP INPUT */}
          {view === "mfa" && (
            <form onSubmit={handleMfaSubmit}>
              <Stack spacing={5} align="center">
                <Text fontSize="sm" color="gray.500" textAlign="center">
                  We sent a 6-digit security code to <strong>{email}</strong>
                </Text>
                <HStack justify="center">
                  <PinInput otp value={otp} onChange={setOtp}>
                    <PinInputField />
                    <PinInputField />
                    <PinInputField />
                    <PinInputField />
                    <PinInputField />
                    <PinInputField />
                  </PinInput>
                </HStack>
                <Button type="submit" colorScheme="blue" width="full" isLoading={loading}>
                  Verify & Sign In
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setView("login")}>
                  Back to Login
                </Button>
              </Stack>
            </form>
          )}

          {/* VIEW 3: FORGOT PASSWORD EMAIL INPUT */}
          {view === "forgot" && (
            <form onSubmit={handleForgotSubmit}>
              <Stack spacing={4}>
                <Text fontSize="sm" color="gray.500">
                  Enter your registered email address and we'll send you a 6-digit password reset code.
                </Text>
                <FormControl isRequired>
                  <FormLabel>Email</FormLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </FormControl>
                <Button type="submit" colorScheme="blue" width="full" isLoading={loading}>
                  Send Reset Code
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setView("login")}>
                  Back to Login
                </Button>
              </Stack>
            </form>
          )}

          {/* VIEW 4: RESET PASSWORD OTP + NEW PASSWORD */}
          {view === "reset" && (
            <form onSubmit={handleResetSubmit}>
              <Stack spacing={4}>
                <Text fontSize="sm" color="gray.500" textAlign="center">
                  Enter the 6-digit code sent to <strong>{email}</strong>
                </Text>
                <HStack justify="center">
                  <PinInput otp value={otp} onChange={setOtp}>
                    <PinInputField />
                    <PinInputField />
                    <PinInputField />
                    <PinInputField />
                    <PinInputField />
                    <PinInputField />
                  </PinInput>
                </HStack>
                <FormControl isRequired>
                  <FormLabel>New Password</FormLabel>
                  <Input
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </FormControl>
                <Button type="submit" colorScheme="blue" width="full" isLoading={loading}>
                  Reset Password
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setView("login")}>
                  Cancel
                </Button>
              </Stack>
            </form>
          )}
        </Box>

        {view === "login" && (
          <Text>
            Don't have an account?{" "}
            <Link to="/signup">
              <Text as="span" color="blue.500">
                Sign Up
              </Text>
            </Link>
          </Text>
        )}
      </VStack>
    </Container>
  );
}

export default Login;