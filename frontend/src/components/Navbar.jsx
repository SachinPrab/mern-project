import { Button, Container, Flex, HStack, Text, useColorMode, useToast } from "@chakra-ui/react";
import { Link, useNavigate } from "react-router-dom";
import { PlusSquareIcon, LockIcon } from "@chakra-ui/icons";
import { IoMoon } from "react-icons/io5";
import { LuSun } from "react-icons/lu";
import { useAuth } from "../context/AuthContext";
import { logoutUser, toggleMfa } from "../services/api";

const Navbar = () => {
	const { colorMode, toggleColorMode } = useColorMode();
	const { isAuthenticated, setIsAuthenticated, user, setUser } = useAuth();
	const navigate = useNavigate();
	const toast = useToast();

	const handleToggleMfa = async () => {
		try {
			const data = await toggleMfa();
			setUser((prev) => ({ ...prev, mfaEnabled: data.mfaEnabled }));
			toast({
				title: data.message,
				status: "success",
				duration: 3000,
				isClosable: true,
			});
		} catch (error) {
			toast({
				title: "Error updating MFA",
				description: error.message,
				status: "error",
				duration: 3000,
				isClosable: true,
			});
		}
	};

	const handleLogout = async () => {
		try {
			await logoutUser();
			setIsAuthenticated(false);
			setUser(null);
			toast({
				title: "Logged out successfully",
				status: "success",
				duration: 3000,
				isClosable: true,
			});
			navigate("/login");
		} catch (error) {
			toast({
				title: "Error logging out",
				status: "error",
				duration: 3000,
				isClosable: true,
			});
		}
	};

	return (
		<Container maxW={"1140px"} px={4}>
			<Flex
				h={16}
				alignItems={"center"}
				justifyContent={"space-between"}
				flexDir={{ base: "column", sm: "row" }}
			>
				<Text
					fontSize={{ base: "22", sm: "28" }}
					fontWeight={"bold"}
					textTransform={"uppercase"}
					textAlign={"center"}
					bgGradient={"linear(to-r, cyan.400, blue.500)"}
					bgClip={"text"}
				>
					<Link to={"/"}>Product Store 🛒</Link>
				</Text>

				<HStack spacing={3} alignItems={"center"}>
					{isAuthenticated ? (
						<>
							<Link to={"/create"}>
								<Button title="Create Product">
									<PlusSquareIcon fontSize={20} />
								</Button>
							</Link>
							<Button
								onClick={handleToggleMfa}
								colorScheme={user?.mfaEnabled ? "green" : "gray"}
								variant="outline"
								leftIcon={<LockIcon />}
								size="md"
							>
								{user?.mfaEnabled ? "MFA: ON" : "MFA: OFF"}
							</Button>
							<Button onClick={handleLogout} colorScheme="red">
								Logout
							</Button>
						</>
					) : (
						<Link to={"/login"}>
							<Button colorScheme="blue">Login</Button>
						</Link>
					)}
					<Button onClick={toggleColorMode}>
						{colorMode === "light" ? <IoMoon /> : <LuSun size="20" />}
					</Button>
				</HStack>
			</Flex>
		</Container>
	);
};
export default Navbar;