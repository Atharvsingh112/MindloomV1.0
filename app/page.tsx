import Link from "next/link";
import { ArrowRight, Sparkles, BookOpen, Video, Brain, Zap, CheckCircle2 } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0A0B10] text-[#E6EEF3]">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 py-20 md:py-32">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center space-y-8">
            <h1 className="text-5xl md:text-7xl font-heading font-bold gradient-text">
              Mindloom
            </h1>
            <p className="text-xl md:text-2xl text-[#A9B0B8] max-w-2xl mx-auto">
              Transform your study sessions with AI-powered tools. Summarize, learn, and master any topic.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
              <Link
                href="/signup"
                className="px-8 py-4 bg-[#00E6A8] text-[#0A0B10] font-semibold rounded-lg hover:bg-[#00D49A] transition-all duration-300 flex items-center gap-2"
              >
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/signin"
                className="px-8 py-4 border-2 border-[#4F5D75] text-[#E6EEF3] font-semibold rounded-lg hover:border-[#00E6A8] transition-all duration-300"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-20 bg-[#11141A]">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-center mb-16">
            Powerful Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="p-6 bg-[#0A0B10] rounded-xl border border-[#4F5D75]/30 card-hover"
              >
                <div className="w-12 h-12 bg-[#00E6A8]/20 rounded-lg flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-[#A9B0B8]">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="px-4 py-20">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-center mb-16">
            Choose Your Plan
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-[#11141A] rounded-xl border border-[#4F5D75]/30">
              <h3 className="text-2xl font-semibold mb-4">Free Plan</h3>
              <div className="text-4xl font-bold mb-6">$0<span className="text-lg text-[#A9B0B8]">/month</span></div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#00E6A8]" />
                  <span>5 Document/Text Summaries</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#00E6A8]" />
                  <span>3 YouTube Summaries</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#00E6A8]" />
                  <span>10 Flashcards</span>
                </li>
              </ul>
            </div>
            <div className="p-8 bg-[#11141A] rounded-xl border-2 border-[#00E6A8] relative">
              <div className="absolute top-0 right-0 bg-[#00E6A8] text-[#0A0B10] px-4 py-1 rounded-bl-lg text-sm font-semibold">
                Popular
              </div>
              <h3 className="text-2xl font-semibold mb-4">Pro Plan</h3>
              <div className="text-4xl font-bold mb-6">$9.99<span className="text-lg text-[#A9B0B8]">/month</span></div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#00E6A8]" />
                  <span>Unlimited Summaries</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#00E6A8]" />
                  <span>Unlimited YouTube Summaries</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#00E6A8]" />
                  <span>Unlimited Flashcards</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#00E6A8]" />
                  <span>All Premium Features</span>
                </li>
              </ul>
              <Link
                href="/signup"
                className="block w-full text-center px-6 py-3 bg-[#00E6A8] text-[#0A0B10] font-semibold rounded-lg hover:bg-[#00D49A] transition-all"
              >
                Upgrade Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20 bg-[#11141A]">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-heading font-bold mb-6">
            Ready to Transform Your Learning?
          </h2>
          <p className="text-xl text-[#A9B0B8] mb-8">
            Join thousands of students using Mindloom to ace their studies.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-8 py-4 bg-[#00E6A8] text-[#0A0B10] font-semibold rounded-lg hover:bg-[#00D49A] transition-all duration-300"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}

const features = [
  {
    icon: <BookOpen className="w-6 h-6 text-[#00E6A8]" />,
    title: "Document Summarization",
    description: "Upload PDFs, Word docs, or paste text to get instant AI-powered summaries.",
  },
  {
    icon: <Video className="w-6 h-6 text-[#00E6A8]" />,
    title: "YouTube Summaries",
    description: "Extract and summarize key points from any YouTube video automatically.",
  },
  {
    icon: <Sparkles className="w-6 h-6 text-[#00E6A8]" />,
    title: "Flashcard Generator",
    description: "Create interactive flashcards from your content with AI assistance.",
  },
  {
    icon: <Brain className="w-6 h-6 text-[#00E6A8]" />,
    title: "Mind Maps",
    description: "Visualize complex topics with AI-generated mind maps and diagrams.",
  },
  {
    icon: <Zap className="w-6 h-6 text-[#00E6A8]" />,
    title: "Quiz Generator",
    description: "Test your knowledge with AI-generated quizzes and Q&A sets.",
  },
  {
    icon: <CheckCircle2 className="w-6 h-6 text-[#00E6A8]" />,
    title: "Knowledge Gap Search",
    description: "Find what you're missing with intelligent embedding-based search.",
  },
];

