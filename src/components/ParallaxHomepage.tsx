import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import AuthModal from "./AuthModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Target,
  TrendingDown,
  Users,
  Calculator,
  PiggyBank,
  CreditCard,
  TrendingUp,
  BarChart3,
  DollarSign,
  Shield,
  Calendar,
  Bell,
  Smartphone,
  Download,
  ArrowRight,
  Star,
  Check,
  Zap,
  Globe,
  Lock,
  Headphones,
  Heart,
  UserPlus,
  Home,
  Share2,
  Settings,
} from "lucide-react";
import { User } from "@supabase/supabase-js";

interface ParallaxHomepageProps {
  onGetStarted: () => void;
  user?: User | null;
}

const ParallaxHomepage = ({ onGetStarted, user }: ParallaxHomepageProps) => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const individualFeatures = [
    {
      icon: <BarChart3 className="w-12 h-12 text-blue-600" />,
      title: "Smart Personal Dashboard",
      description:
        "Track your individual finances with AI-powered insights and real-time analytics.",
      details: [
        "Personal expense tracking",
        "Individual savings goals",
        "Budget management",
        "Investment portfolio",
      ],
      bgColor: "from-blue-50 to-indigo-100",
      accentColor: "blue-600",
    },
    {
      icon: <PiggyBank className="w-12 h-12 text-green-600" />,
      title: "Personal Savings Goals",
      description:
        "Set and achieve your personal financial milestones with automated tracking.",
      details: [
        "Emergency fund planning",
        "Vacation savings",
        "Personal purchases",
        "Investment goals",
      ],
      bgColor: "from-green-50 to-emerald-100",
      accentColor: "green-600",
    },
    {
      icon: <Target className="w-12 h-12 text-purple-600" />,
      title: "Individual Budget Control",
      description:
        "Master your personal spending with intelligent budget recommendations.",
      details: [
        "Category-wise budgets",
        "Spending alerts",
        "Bill reminders",
        "Financial insights",
      ],
      bgColor: "from-purple-50 to-violet-100",
      accentColor: "purple-600",
    },
  ];

  const familyFeatures = [
    {
      icon: <Users className="w-12 h-12 text-rose-600" />,
      title: "Family Financial Hub",
      description:
        "Coordinate family finances with shared budgets, goals, and transparent spending tracking.",
      details: [
        "Shared family budgets",
        "Joint savings goals",
        "Expense splitting",
        "Family financial reports",
      ],
      bgColor: "from-rose-50 to-pink-100",
      accentColor: "rose-600",
    },
    {
      icon: <Home className="w-12 h-12 text-orange-600" />,
      title: "Household Management",
      description:
        "Manage family expenses, allowances, and financial responsibilities seamlessly.",
      details: [
        "Household expense tracking",
        "Children's allowances",
        "Family bill management",
        "Shared financial goals",
      ],
      bgColor: "from-orange-50 to-amber-100",
      accentColor: "orange-600",
    },
    {
      icon: <Shield className="w-12 h-12 text-teal-600" />,
      title: "Family Security & Control",
      description:
        "Secure family financial management with role-based permissions and parental controls.",
      details: [
        "Role-based access",
        "Parental controls",
        "Spending limits",
        "Activity monitoring",
      ],
      bgColor: "from-teal-50 to-cyan-100",
      accentColor: "teal-600",
    },
  ];

  const stats = [
    {
      label: "Active Users",
      value: "10,000+",
      icon: <Users className="w-5 h-5" />,
    },
    {
      label: "Families Connected",
      value: "2,500+",
      icon: <Heart className="w-5 h-5" />,
    },
    {
      label: "Money Saved",
      value: "₹50Cr+",
      icon: <PiggyBank className="w-5 h-5" />,
    },
    {
      label: "Financial Goals Achieved",
      value: "25,000+",
      icon: <Target className="w-5 h-5" />,
    },
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Working Professional",
      content:
        "The personal dashboard helped me save ₹50,000 last year. The insights are incredible!",
      rating: 5,
      mode: "individual",
    },
    {
      name: "Rajesh & Meera Kumar",
      role: "Family of 4",
      content:
        "Family mode transformed how we manage household expenses. Our kids now understand money better!",
      rating: 5,
      mode: "family",
    },
    {
      name: "Anita Desai",
      role: "Single Parent",
      content:
        "Perfect for managing both my personal finances and teaching my children about money.",
      rating: 5,
      mode: "both",
    },
  ];

  const FeatureSection = ({ features, title, subtitle, transform }: any) => (
    <div
      className="py-20 relative overflow-hidden"
      style={{ transform: `translateY(${transform}px)` }}
    >
      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {title}
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">{subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {features.map((feature: any, index: number) => (
            <Card
              key={index}
              className={`relative overflow-hidden transition-all duration-500 hover:scale-105 hover:shadow-2xl bg-gradient-to-br ${feature.bgColor} border-0`}
            >
              <CardHeader className="pb-4">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`p-3 rounded-xl bg-white shadow-lg`}>
                    {feature.icon}
                  </div>
                  <div>
                    <CardTitle className="text-xl text-gray-900">
                      {feature.title}
                    </CardTitle>
                  </div>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {feature.details.map((detail: string, i: number) => (
                    <div key={i} className="flex items-center gap-2">
                      <Check
                        className={`w-4 h-4 text-${feature.accentColor}`}
                      />
                      <span className="text-sm text-gray-700">{detail}</span>
                    </div>
                  ))}
                </div>
                <Button
                  className={`w-full mt-6 bg-${feature.accentColor} hover:bg-${feature.accentColor}/90 text-white`}
                  onClick={user ? onGetStarted : () => setShowAuthModal(true)}
                >
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-screen flex items-center">
        <div
          className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-emerald-600/10"
          style={{ transform: `translateY(${scrollY * 0.5}px)` }}
        />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="text-center max-w-5xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                <DollarSign className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                EasySave Flow
              </h1>
            </div>

            <h2 className="text-4xl md:text-7xl font-bold text-gray-900 mb-8 leading-tight">
              Master Your Money,
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                Individual & Family
              </span>
            </h2>

            <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
              The complete financial platform that grows with you - from
              personal finance mastery to comprehensive family financial
              management.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
              <Button
                onClick={user ? onGetStarted : () => setShowAuthModal(true)}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white px-10 py-6 text-xl rounded-xl shadow-lg hover:shadow-xl transition-all"
              >
                {user ? "Go to Dashboard" : "Start Your Journey"}
                <ArrowRight className="w-6 h-6 ml-3" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="px-10 py-6 text-xl rounded-xl border-2 hover:bg-gray-50"
                onClick={() => setShowAuthModal(true)}
              >
                <Smartphone className="w-6 h-6 mr-3" />
                Download App
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                <span>Bank-level Security</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-green-600" />
                <span>256-bit Encryption</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-green-600" />
                <span>Real-time Sync</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-green-600" />
                <span>Family-First Design</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section
        className="py-16 bg-white/80 backdrop-blur-sm relative"
        style={{ transform: `translateY(${scrollY * -0.1}px)` }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center group hover:scale-105 transition-transform"
              >
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="p-2 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-lg text-white group-hover:shadow-lg transition-shadow">
                    {stat.icon}
                  </div>
                  <span className="text-3xl md:text-4xl font-bold text-gray-900">
                    {stat.value}
                  </span>
                </div>
                <p className="text-gray-600 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Individual Mode Section */}
      <FeatureSection
        features={individualFeatures}
        title="Master Your Personal Finances"
        subtitle="Take complete control of your individual financial journey with AI-powered insights and intelligent automation."
        transform={scrollY * -0.05}
      />

      {/* Family Mode Section */}
      <section className="relative">
        <div
          className="absolute inset-0 bg-gradient-to-r from-rose-100/50 to-orange-100/50"
          style={{ transform: `translateY(${scrollY * 0.02}px)` }}
        />
        <FeatureSection
          features={familyFeatures}
          title="Transform Family Financial Management"
          subtitle="Bring your family together with shared financial goals, transparent budgeting, and collaborative money management."
          transform={scrollY * 0.03}
        />
      </section>

      {/* Testimonials */}
      <section
        className="py-20 bg-white/80 backdrop-blur-sm relative"
        style={{ transform: `translateY(${scrollY * -0.02}px)` }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Loved by Individuals & Families
            </h2>
            <p className="text-xl text-gray-600">
              See how EasySave Flow transforms financial lives across different
              life stages
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card
                key={index}
                className="p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-gray-600 mb-4 italic">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                  <Badge
                    variant={
                      testimonial.mode === "family" ? "default" : "secondary"
                    }
                    className="text-xs"
                  >
                    {testimonial.mode === "both"
                      ? "Both Modes"
                      : testimonial.mode === "family"
                        ? "Family Mode"
                        : "Personal Mode"}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-20 bg-gradient-to-r from-blue-600 to-emerald-600 relative overflow-hidden"
        style={{ transform: `translateY(${scrollY * 0.05}px)` }}
      >
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-4xl mx-auto text-white">
            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              Ready to Transform Your Financial Life?
            </h2>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Join thousands who have mastered their money with EasySave Flow.
              Start with personal finance, grow into family management.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Button
                onClick={user ? onGetStarted : () => setShowAuthModal(true)}
                size="lg"
                className="bg-white text-blue-600 hover:bg-gray-100 px-10 py-6 text-xl rounded-xl shadow-lg"
              >
                {user ? "Access Your Dashboard" : "Start Your Free Journey"}
                <ArrowRight className="w-6 h-6 ml-3" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white text-white hover:bg-white hover:text-blue-600 px-10 py-6 text-xl rounded-xl"
              >
                <UserPlus className="w-6 h-6 mr-3" />
                Invite Your Family
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-gray-900 text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-white" />
                </div>
                <span className="text-xl font-bold">EasySave Flow</span>
              </div>
              <p className="text-gray-400 text-sm">
                Your complete financial command center for individuals and
                families.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Personal Features</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Budget Management</li>
                <li>Expense Tracking</li>
                <li>Investment Portfolio</li>
                <li>Savings Goals</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Family Features</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Shared Budgets</li>
                <li>Family Goals</li>
                <li>Expense Splitting</li>
                <li>Parental Controls</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>
              &copy; 2024 EasySave Flow. All rights reserved. Made with ❤️ for
              your financial success.
            </p>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal open={showAuthModal} onOpenChange={setShowAuthModal} />
    </div>
  );
};

export default ParallaxHomepage;
