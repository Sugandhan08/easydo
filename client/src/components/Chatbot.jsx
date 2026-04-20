import { useState, useRef, useEffect } from "react";

const getReply = (input) => {
  const msg = input.toLowerCase().trim();

  // Greetings
  if (msg.match(/^(hi|hello|hey|vanakkam|helo|good morning|good evening|good afternoon)/)) {
    return "Hello! 👋 Welcome to EasyDo! I'm your assistant. How can I help you today?\n\nYou can ask me about:\n• Booking a service\n• Available services\n• Pricing\n• How the app works";
  }

  // How are you
  if (msg.match(/(how are you|how r u|wassup|what's up)/)) {
    return "I'm doing great, thanks for asking! 😊 Ready to help you book amazing services. What do you need today?";
  }

  // Services list
  if (msg.match(/(services|what.*offer|available|categories|list)/)) {
    return "🎯 EasyDo offers 8 services:\n\n🏠 Home Services - Cleaning, plumbing, electrician\n💆 Beauty - Haircut, facial, spa at home\n🛵 Bike Repair - Doorstep service\n📦 Parcel - Local delivery\n🛒 Kirana - Grocery ordering\n🚗 Ride - Cab & auto booking\n👴 Care - Elder & child care\n📚 Learn - Tutors & coaches\n\nTap any service on the home page to book!";
  }

  // Pricing
  if (msg.match(/(price|cost|charge|rate|fee|how much|rs|rupee)/)) {
    return "💰 Our service rates:\n\n🏠 Home Services: Rs.299-499/hr\n💆 Beauty: Rs.199-349/hr\n🛵 Bike Repair: Rs.149-179/hr\n📦 Parcel: Rs.99-129/hr\n🛒 Kirana: Rs.79-89/hr\n🚗 Ride: Rs.59-69/hr\n👴 Care: Rs.399-449/hr\n📚 Learn: Rs.499-549/hr\n\nFinal price shown before booking confirmation!";
  }

  // How to book
  if (msg.match(/(how.*book|book.*service|booking|how.*order|steps|process)/)) {
    return "📋 How to book a service:\n\n1️⃣ Tap a service category on Home page\n2️⃣ Browse available providers\n3️⃣ Tap 'Book Now' on your preferred provider\n4️⃣ Enter your address & schedule\n5️⃣ Pay online via UPI/Card\n6️⃣ Provider will confirm your booking!\n\nEasy as that! 🎉";
  }

  // Payment
  if (msg.match(/(pay|payment|upi|card|online|razorpay|cash)/)) {
    return "💳 Payment Options:\n\n✅ UPI (GPay, PhonePe, Paytm)\n✅ Credit/Debit Cards\n✅ Net Banking\n✅ Wallets\n\nAll payments are secured by Razorpay 🔒\nYou can also choose 'Pay Later' to book without payment.";
  }

  // Cancel booking
  if (msg.match(/(cancel|cancellation|cancel.*booking)/)) {
    return "❌ To cancel a booking:\n\n1. Go to 'Bookings' tab\n2. Find your booking\n3. Tap 'Cancel Booking'\n\n⚠️ You can only cancel PENDING or CONFIRMED bookings.\nCompleted bookings cannot be cancelled.";
  }

  // Track booking
  if (msg.match(/(track|status|where.*provider|when.*arrive|update)/)) {
    return "📍 Track your booking:\n\n1. Go to 'Bookings' tab\n2. You'll see real-time status:\n\n🟡 PENDING - Waiting for provider\n🔵 CONFIRMED - Provider accepted\n🟠 IN PROGRESS - Service ongoing\n🟢 COMPLETED - Done!\n🔴 CANCELLED\n\nYou get notified instantly for every update! 🔔";
  }

  // Home services
  if (msg.match(/(home|cleaning|clean|plumb|electrician|carpenter|repair.*home)/)) {
    return "🏠 Home Services include:\n\n• House cleaning\n• Plumbing repairs\n• Electrical work\n• Carpentry\n• Painting\n• AC servicing\n\nPrice: Rs.299-499/hr\nAvailable providers in Chennai!\n\nGo to Home → Home Services to book! 👆";
  }

  // Beauty
  if (msg.match(/(beauty|haircut|hair|facial|spa|wax|salon|makeup|massage)/)) {
    return "💆 Beauty Services at your doorstep:\n\n• Haircut & styling\n• Facial & cleanup\n• Spa & massage\n• Waxing\n• Manicure & pedicure\n• Bridal makeup\n\nPrice: Rs.199-349/hr\nAll from certified beauticians!\n\nGo to Home → Beauty to book! 💅";
  }

  // Bike repair
  if (msg.match(/(bike|motorcycle|scooter|vehicle|puncture|tyre|engine)/)) {
    return "🛵 Bike Repair Services:\n\n• Doorstep service\n• Puncture repair\n• Engine checkup\n• Oil change\n• Battery replacement\n• General servicing\n\nPrice: Rs.149-179/hr\nMechanic comes to your location!\n\nGo to Home → Bike Repair to book! 🔧";
  }

  // Kirana / Grocery
  if (msg.match(/(kirana|grocery|groceries|vegetables|vegetables|food|shop|dal|rice)/)) {
    return "🛒 Kirana Service:\n\n• Order from local shops\n• Fresh vegetables & fruits\n• Daily essentials\n• Fast local delivery\n\nPrice: Rs.79-89 delivery charge\nSupports local businesses! 🙏\n\nGo to Home → Kirana to order! 🛒";
  }

  // Ride
  if (msg.match(/(ride|cab|auto|taxi|driver|travel|transport|car)/)) {
    return "🚗 Ride Service:\n\n• Cab booking\n• Auto rickshaw\n• Local trips\n• Airport drops\n• Outstation travel\n\nPrice: Rs.59-69/hr\nTrained & verified drivers!\n\nGo to Home → Ride to book! 🚗";
  }

  // Care
  if (msg.match(/(care|elder|old.*age|baby|babysit|nurse|nursing|child|kid)/)) {
    return "👴 Care Services:\n\n• Elder care at home\n• Babysitting\n• Nursing assistance\n• Physiotherapy\n• Medical companion\n\nPrice: Rs.399-449/hr\nTrained & background-verified caregivers!\n\nGo to Home → Care to book! 🤝";
  }

  // Learn / Tutor
  if (msg.match(/(learn|tutor|teach|class|study|music|fitness|yoga|coach|education)/)) {
    return "📚 Learn Services:\n\n• Home tutors (all subjects)\n• Music lessons\n• Fitness coaching\n• Yoga & meditation\n• Dance classes\n• Language learning\n\nPrice: Rs.499-549/hr\nExperienced & qualified tutors!\n\nGo to Home → Learn to book! 📚";
  }

  // Parcel
  if (msg.match(/(parcel|deliver|package|send|courier|shipping)/)) {
    return "📦 Parcel Delivery:\n\n• Local package delivery\n• Same day delivery\n• Safe & secure\n• Real-time tracking\n• Affordable rates\n\nPrice: Rs.99-129 per delivery\n\nGo to Home → Parcel to book! 📦";
  }

  // Provider / become provider
  if (msg.match(/(provider|provide.*service|join.*provider|earn|work|job|become)/)) {
    return "🔧 Want to become a provider?\n\n1. Register with role 'Provider'\n2. Complete your profile\n3. Set your service category\n4. Set your hourly rate\n5. Start accepting bookings!\n\n💰 Earn on your own schedule\n⭐ Build your reputation with reviews\n\nRegister now → tap 'Create Account'!";
  }

  // Review / Rating
  if (msg.match(/(review|rating|rate|feedback|stars)/)) {
    return "⭐ Reviews & Ratings:\n\nAfter your service is COMPLETED:\n1. Go to Bookings tab\n2. Find the completed booking\n3. Tap the star rating\n4. Write a comment\n5. Submit!\n\nYour reviews help other customers choose the best providers 🙏";
  }

  // Notifications
  if (msg.match(/(notification|alert|notify|update.*me)/)) {
    return "🔔 Notifications:\n\nYou get real-time alerts when:\n• Provider accepts your booking ✅\n• Service starts 🔧\n• Service completes ⭐\n• Booking is cancelled ❌\n\nCheck the 🔔 Alerts tab in the bottom navigation!";
  }

  // Account / Profile
  if (msg.match(/(account|profile|edit.*profile|change.*name|update.*profile|password)/)) {
    return "👤 Managing your profile:\n\n1. Tap 'Profile' in bottom nav\n2. Tap ✏️ Edit button\n3. Update your name, phone\n4. Upload profile photo 📷\n5. Tap 💾 Save\n\nYour info is always secure with us 🔒";
  }

  // Contact / Support
  if (msg.match(/(contact|support|help|issue|problem|complaint|call|phone.*number)/)) {
    return "📞 Need help?\n\n• Email: support@easydo.com\n• Phone: 1800-EASYDO\n• Hours: 9AM - 9PM daily\n\nOr describe your issue here and I'll try to help! 😊";
  }

  // Thank you
  if (msg.match(/(thank|thanks|thank you|tq|ty|thx|nandri)/)) {
    return "You're welcome! 😊 Happy to help!\n\nIs there anything else you'd like to know about EasyDo? I'm here 24/7! 🤖";
  }

  // Bye
  if (msg.match(/(bye|goodbye|see you|talk later|exit|close)/)) {
    return "Goodbye! 👋 Have a great day!\n\nCome back anytime you need help. EasyDo is always here for you! ⚡";
  }

  // About app / company
  if (msg.match(/(about|easydo|antigravity|company|who.*you|what.*app)/)) {
    return "⚡ About EasyDo:\n\nEasyDo is a multi-service on-demand platform by Antigravity.\n\nWe connect customers with skilled service providers across 8 categories in Chennai.\n\n🎯 Our mission: Make daily services easy, affordable & reliable for everyone!\n\n🏆 Built with ❤️ for the people of Chennai";
  }

  // Location / City
  if (msg.match(/(location|city|where|chennai|available.*city|which.*city)/)) {
    return "📍 Currently available in:\n\n🏙️ Chennai (All areas)\n\nComing soon to more cities!\n\nAll our providers are located in Chennai and serve nearby areas. Enter your address during booking for accurate service!";
  }

  // Default fallback
  const fallbacks = [
    "I'm not sure about that, but I can help you with:\n\n• 📋 Booking a service\n• 💰 Pricing information\n• 🔧 Service categories\n• ❌ Cancellations\n• 👤 Account help\n\nWhat would you like to know?",
    "Hmm, I didn't quite get that 🤔\n\nTry asking me:\n• 'How do I book?'\n• 'What services do you have?'\n• 'How much does it cost?'\n• 'How to cancel a booking?'",
    "I'm still learning! 😊 Could you rephrase that?\n\nOr pick a quick question below to get started!",
  ];

  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm EasyDo Assistant 👋\n\nHow can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = (text) => {
    const msg = text || input.trim();
    if (!msg) return;

    setMessages((prev) => [...prev, { role: "user", content: msg }]);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      const reply = getReply(msg);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      setLoading(false);
    }, 600);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickReplies = [
    "What services are available?",
    "How do I book?",
    "How much does it cost?",
    "How to become a provider?",
  ];

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        style={styles.fab}
      >
        {open ? "✕" : "🤖"}
      </button>

      {open && (
        <div style={styles.chatWindow}>
          <div style={styles.header}>
            <div style={styles.headerLeft}>
              <div style={styles.botAvatar}>🤖</div>
              <div>
                <p style={styles.botName}>EasyDo Assistant</p>
                <p style={styles.botStatus}>● Always Online • Free</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={styles.closeBtn}>✕</button>
          </div>

          <div style={styles.messages}>
            {messages.map((msg, i) => (
              <div key={i} style={{ ...styles.msgRow, justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                {msg.role === "assistant" && (
                  <div style={styles.msgAvatar}>🤖</div>
                )}
                <div style={{
                  ...styles.bubble,
                  background: msg.role === "user" ? "linear-gradient(135deg, #FF6B35, #ff8c5a)" : "#f0f0f5",
                  color: msg.role === "user" ? "#fff" : "#1a1a1a",
                  borderBottomRightRadius: msg.role === "user" ? 4 : 16,
                  borderBottomLeftRadius: msg.role === "assistant" ? 4 : 16,
                }}>
                  {msg.content.split("\n").map((line, j) => (
                    <span key={j}>{line}{j < msg.content.split("\n").length - 1 && <br />}</span>
                  ))}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ ...styles.msgRow, justifyContent: "flex-start" }}>
                <div style={styles.msgAvatar}>🤖</div>
                <div style={{ ...styles.bubble, background: "#f0f0f5" }}>
                  <div style={styles.typing}>
                    {[0, 0.2, 0.4].map((delay, i) => (
                      <span key={i} style={{ ...styles.dot, animationDelay: delay + "s" }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 1 && (
            <div style={styles.quickReplies}>
              {quickReplies.map((q) => (
                <button key={q} style={styles.quickBtn} onClick={() => sendMessage(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}

          <div style={styles.inputRow}>
            <input
              style={styles.input}
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              style={{ ...styles.sendBtn, opacity: input.trim() ? 1 : 0.5 }}
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
            >
              ➤
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-8px); }
        }
      `}</style>
    </>
  );
}

const styles = {
  fab: { position: "fixed", bottom: 90, right: 16, width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", border: "none", cursor: "pointer", boxShadow: "0 4px 20px rgba(255,107,53,0.5)", zIndex: 1000, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center" },
  chatWindow: { position: "fixed", bottom: 160, right: 16, width: 320, height: 460, background: "#fff", borderRadius: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", display: "flex", flexDirection: "column", overflow: "hidden", zIndex: 999, border: "1px solid #f0f0f0" },
  header: { background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  headerLeft: { display: "flex", alignItems: "center", gap: 10 },
  botAvatar: { width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 },
  botName: { color: "#fff", fontWeight: 700, fontSize: 14 },
  botStatus: { color: "rgba(255,255,255,0.8)", fontSize: 10, marginTop: 1 },
  closeBtn: { background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontSize: 12, fontWeight: 700 },
  messages: { flex: 1, overflowY: "auto", padding: "12px", display: "flex", flexDirection: "column", gap: 10 },
  msgRow: { display: "flex", alignItems: "flex-end", gap: 6 },
  msgAvatar: { width: 26, height: 26, borderRadius: "50%", background: "#fff0eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0 },
  bubble: { maxWidth: "78%", padding: "10px 13px", borderRadius: 16, fontSize: 12, lineHeight: 1.6, wordBreak: "break-word" },
  typing: { display: "flex", gap: 4, alignItems: "center", padding: "2px 0" },
  dot: { width: 7, height: 7, borderRadius: "50%", background: "#aaa", display: "inline-block", animation: "bounce 1.2s infinite" },
  quickReplies: { padding: "0 10px 8px", display: "flex", flexWrap: "wrap", gap: 6 },
  quickBtn: { background: "#fff0eb", border: "1px solid #ffe0d0", color: "#FF6B35", borderRadius: 20, padding: "5px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" },
  inputRow: { display: "flex", gap: 8, padding: "10px 12px", borderTop: "1px solid #f0f0f0" },
  input: { flex: 1, padding: "10px 14px", borderRadius: 20, border: "1.5px solid #e5e7eb", fontSize: 13, outline: "none", fontFamily: "inherit", background: "#fafafa" },
  sendBtn: { width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", border: "none", color: "#fff", fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
};