import { useState } from "react";

function App() {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I'm RoastAI. How can I help you today?"
    }
  ]);

  const [recommendationStep, setRecommendationStep] = useState(null);

  const [coffeePreference, setCoffeePreference] = useState({});

  const coffeeMenu = {
    cappuccino: {
      description:
        "☕ Cappuccino is made with espresso, steamed milk and milk foam.",
      price: "$4.50",
    },

    latte: {
      description:
        "☕ Latte is made with espresso and steamed milk.",
      price: "$5.00",
    },

    espresso: {
      description:
        "☕ Espresso is a strong concentrated coffee.",
      price: "$3.00",
    },

    "cold brew": {
      description:
        "☕ Cold Brew is brewed with cold water for a smooth taste.",
      price: "$5.50",
    },
  };

  const keywords = {
    greeting: [
      "hello",
      "hi",
      "hey",
      "good morning",
      "good evening"
    ],

    cold: [
      "cold",
      "iced",
      "chilled",
      "refreshing",
      "cool"
    ],

    hot: [
      "hot",
      "warm",
      "steaming"
    ],

    recommend: [
      "recommend",
      "suggest",
      "advice"
    ]
  };

  function containsKeyword(text, words) {
    return words.some(word =>
      text.includes(word)
    );
  }

  function detectIntent(text) {
    text = text.toLowerCase();

    if (containsKeyword(text, keywords.greeting)) {
      return "greeting";
    }

    if (containsKeyword(text, keywords.recommend)) {
      return "recommendCoffee";
    }

    if (containsKeyword(text, keywords.cold)) {
      return "coldCoffee";
    }

    if (containsKeyword(text, keywords.hot)) {
      return "hotCoffee";
    }

    return "unknown";
  }

  const positiveWords = [
    "love",
    "great",
    "awesome",
    "amazing"
  ];

  const negativeWords = [
    "hate",
    "bad",
    "terrible",
    "awful",
    "poor"
  ];

  function analyzeSentiment(text) {
    text = text.toLowerCase();

    // Ignore greetings
    if (
      text.includes("good morning") ||
      text.includes("good evening") ||
      text.includes("hello") ||
      text.includes("hi") ||
      text.includes("hey")
    ) {
      return "neutral";
    }

    for (let word of positiveWords) {
      if (text.includes(word)) {
        return "positive";
      }
    }

    for (let word of negativeWords) {
      if (text.includes(word)) {
        return "negative";
      }
    }

    return "neutral";
  }

  function extractCoffee(text) {
    text = text.toLowerCase();

    for (let coffee in coffeeMenu) {
      if (text.includes(coffee)) {
        return coffee;
      }
    }

    return null;
  }

  function getBotResponse(userMessage) {
  const sentiment = analyzeSentiment(userMessage);

  const coffee = extractCoffee(userMessage);

  // Coffee Information Feature
  if (
    coffee &&
    userMessage.toLowerCase().includes("tell me about")
  ) {
    return `${coffeeMenu[coffee].description}

Price: ${coffeeMenu[coffee].price}`;
  }

  // Sentiment Analysis
  if (sentiment === "positive") {
    return "😊 Thank you! I'm happy you're enjoying our coffee.";
  }

  if (sentiment === "negative") {
    return "😔 Sorry to hear that. We'll try to improve.";
  }

  // Intent Detection
  const intent = detectIntent(userMessage);

  switch (intent) {
    case "greeting":
      return "Hello! ☕ How can I help you today?";

    case "coldCoffee":
      return "I recommend Cold Brew, Iced Latte, or Frappuccino.";

    case "hotCoffee":
      return "You may enjoy Cappuccino, Latte, or Espresso.";

    case "recommendCoffee":
      setRecommendationStep("temperature");
      return "Do you prefer Hot or Cold coffee?";

    default:
      return "Sorry, I didn't understand that. Try asking about coffee.";
  }
}

  

//   if (
//     coffee &&
//     userMessage.toLowerCase().includes("tell me about")
//   ) {
//     return `
// ${coffeeMenu[coffee].description}

// Price: ${coffeeMenu[coffee].price}
// `;
//   }

  function handleRecommendationFlow(userInput) {
    const input = userInput.toLowerCase();

    if (recommendationStep === "temperature") {
      setCoffeePreference({
        temperature: input,
      });

      setRecommendationStep("sweetness");

      return "Do you like Sweet or Normal coffee?";
    }

    if (recommendationStep === "sweetness") {
      const preference = {
        ...coffeePreference,
        sweetness: input,
      };

      setCoffeePreference(preference);

      setRecommendationStep(null);

      if (
        preference.temperature.includes("cold") &&
        preference.sweetness.includes("sweet")
      ) {
        return "☕ I recommend Vanilla Frappuccino.";
      }

      if (
        preference.temperature.includes("cold") &&
        preference.sweetness.includes("normal")
      ) {
        return "☕ I recommend Cold Brew.";
      }

      if (
        preference.temperature.includes("hot") &&
        preference.sweetness.includes("sweet")
      ) {
        return "☕ I recommend Caramel Latte.";
      }

      if (
        preference.temperature.includes("hot") &&
        preference.sweetness.includes("normal")
      ) {
        return "☕ I recommend Cappuccino.";
      }
    }

    return getBotResponse(userInput);
  }

  function sendMessage() {
    if (message.trim() === "") return;

    const userMessage = {
      sender: "user",
      text: message,
    };

    const botMessage = {
      sender: "bot",
      text: handleRecommendationFlow(message),
    };

    setMessages((prev) => [
      ...prev,
      userMessage,
      botMessage,
    ]);

    setMessage("");
  }

  return (
    <div
      style={{
        height: "100vh",
        backgroundColor: "#faf8f5",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "20px",
          borderBottom: "1px solid #ddd",
          background: "#fff",
        }}
      >
        <h2>☕ RoastAI</h2>
        <p>Barista Concierge</p>
      </div>

      {/* Chat Window */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              alignSelf:
                msg.sender === "user"
                  ? "flex-end"
                  : "flex-start",

              backgroundColor:
                msg.sender === "user"
                  ? "#4a3b32"
                  : "#ffffff",

              color:
                msg.sender === "user"
                  ? "#ffffff"
                  : "#2c2520",

              padding: "12px 18px",
              borderRadius: "14px",
              maxWidth: "70%",
              border:
                msg.sender === "bot"
                  ? "1px solid #e3dacd"
                  : "none",
            }}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div
        style={{
          padding: "20px",
          borderTop: "1px solid #ddd",
          background: "#fff",
          display: "flex",
          gap: "10px",
        }}
      >
        <input
          type="text"
          value={message}
          placeholder="Ask about coffee..."
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage();
            }
          }}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />

        <button
          onClick={sendMessage}
          style={{
            padding: "12px 20px",
            backgroundColor: "#4a3b32",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;