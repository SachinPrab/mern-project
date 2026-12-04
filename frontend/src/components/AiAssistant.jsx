import {
  Box,
  Button,
  HStack,
  Input,
  Text,
  useColorModeValue,
  useToast,
  VStack,
  Badge,
} from "@chakra-ui/react";
import { useState } from "react";
import { askStoreAI } from "../services/api";

const AiAssistant = () => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const bg = useColorModeValue("white", "gray.800");
  const answerBg = useColorModeValue("blue.50", "gray.700");
  const toast = useToast();

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setAnswer("");
    try {
      const data = await askStoreAI(question);
      setAnswer(data.answer);
    } catch (error) {
      toast({
        title: "AI Error",
        description: error.message || "Could not fetch answer",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      w="full"
      p={5}
      bg={bg}
      rounded="lg"
      shadow="md"
      borderWidth="1px"
      borderColor={useColorModeValue("blue.100", "gray.700")}
    >
      <VStack align="stretch" spacing={3}>
        <HStack justify="space-between">
          <Text fontWeight="bold" fontSize="lg">
            Ask Store AI ✨
          </Text>
          <Badge colorScheme="purple">RAG Powered</Badge>
        </HStack>

        <form onSubmit={handleAsk}>
          <HStack>
            <Input
              placeholder="e.g., What is the cheapest product? Or recommend items under $100..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={loading}
            />
            <Button
              type="submit"
              colorScheme="blue"
              isLoading={loading}
              loadingText="Thinking"
              px={6}
            >
              Ask
            </Button>
          </HStack>
        </form>

        {answer && (
          <Box p={3} bg={answerBg} rounded="md" mt={2}>
            <Text fontSize="sm" whiteSpace="pre-line">
              {answer}
            </Text>
          </Box>
        )}
      </VStack>
    </Box>
  );
};

export default AiAssistant;