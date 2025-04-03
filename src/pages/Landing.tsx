import logoDark from '@/assets/logo-dark.svg';
import logoLight from '@/assets/logo-light.svg';
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowRight, BarChart, Calendar, Check, CheckCircle, Clock, HelpCircle, Moon, Star, Sun, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApp } from "@/context/AppContext";

const features = [
  {
    title: "Task Management",
    description: "Organize tasks with customizable categories, priorities, and deadlines",
    icon: Check,
  },
  {
    title: "Calendar Integration",
    description: "View tasks in a calendar format and sync with external calendars",
    icon: Calendar,
  },
  {
    title: "Team Collaboration",
    description: "Share tasks and projects with team members for seamless collaboration",
    icon: Users,
  },
  {
    title: "Analytics & Reports",
    description: "Track productivity trends and gain insights with detailed analytics",
    icon: BarChart,
  },
];

const howItWorks = [
  {
    title: "Create your tasks",
    description: "Easily add tasks with detailed descriptions, deadlines, and priority levels",
    icon: CheckCircle,
  },
  {
    title: "Organize and prioritize",
    description: "Group tasks into projects, categories, and use drag-and-drop to prioritize",
    icon: BarChart,
  },
  {
    title: "Track progress",
    description: "Monitor completion rates, see upcoming deadlines, and celebrate achievements",
    icon: Clock,
  },
  {
    title: "Collaborate",
    description: "Share tasks with team members, assign responsibilities, and work together",
    icon: Users,
  },
];

const testimonials = [
  {
    quote: "This app completely transformed how I organize my work and personal life.",
    author: "Sarah J., Product Manager",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    stars: 5,
  },
  {
    quote: "The best productivity tool I've ever used. Simple yet powerful!",
    author: "David M., Software Engineer",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    stars: 5,
  },
  {
    quote: "Our team's productivity increased by 30% since we started using this platform.",
    author: "Michelle T., Team Lead",
    avatar: "https://randomuser.me/api/portraits/women/68.jpg",
    stars: 5,
  },
];

const pricingPlans = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for individuals just getting started",
    features: [
      "Unlimited tasks",
      "Basic categorization",
      "7-day task history",
      "Mobile app access",
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Pro",
    price: "$9.99",
    period: "per month",
    description: "Ideal for professionals and small teams",
    features: [
      "Everything in Free",
      "Unlimited task history",
      "Advanced analytics",
      "Calendar integrations",
      "Priority support",
    ],
    cta: "Start 14-Day Trial",
    popular: true,
  },
  {
    name: "Team",
    price: "$19.99",
    period: "per user/month",
    description: "For teams that need powerful collaboration",
    features: [
      "Everything in Pro",
      "Team collaboration",
      "Role-based permissions",
      "Team analytics",
      "Admin controls",
      "24/7 priority support",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

const faqs = [
  {
    question: "Is there a free trial available?",
    answer: "Yes, you can try TodoFlow Pro for free for 14 days. No credit card required during the trial period.",
  },
  {
    question: "Can I change plans later?",
    answer: "Absolutely! You can upgrade, downgrade, or cancel your plan at any time. Changes to your subscription take effect immediately.",
  },
  {
    question: "How does the team plan work?",
    answer: "The team plan is priced per user and includes all Pro features plus team collaboration tools, role-based permissions, and admin controls.",
  },
  {
    question: "Is my data secure?",
    answer: "TodoFlow takes security seriously. All data is encrypted both in transit and at rest. We use industry-standard security practices to protect your information.",
  },
  {
    question: "Can I import tasks from other tools?",
    answer: "Yes, TodoFlow supports importing tasks from popular tools like Trello, Asana, Todoist, and more with our easy-to-use import wizard.",
  },
  {
    question: "Is there a mobile app?",
    answer: "Yes, TodoFlow is available on iOS and Android, allowing you to manage your tasks on the go and stay synchronized across all your devices.",
  },
];

const FeatureCard = ({ feature }) => {
  const Icon = feature.icon;
  
  return (
    <Card className="h-full group hover:border-primary/50 transition-all duration-300">
      <CardContent className="p-6 flex flex-col h-full">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors duration-300">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
        <p className="text-muted-foreground">{feature.description}</p>
      </CardContent>
    </Card>
  );
};

const PricingCard = ({ plan }) => {
  return (
    <Card className={`relative h-full group transition-all duration-300 hover:border-primary/50 ${plan.popular ? 'border-primary shadow-lg' : ''}`}>
      {plan.popular && (
        <div className="absolute -top-3 left-0 right-0 flex justify-center">
          <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
        </div>
      )}
      <CardHeader className="pb-3">
        <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
        <div className="mt-2 flex items-baseline">
          <span className="text-3xl font-bold tracking-tight">{plan.price}</span>
          {plan.period && <span className="ml-1 text-sm text-muted-foreground">{plan.period}</span>}
        </div>
        <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
      </CardHeader>
      <CardContent className="pb-4">
        <ul className="space-y-3">
          {plan.features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2">
              <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className={`w-full gap-2 ${plan.popular ? '' : 'variant-outline'}`}>
          {plan.cta} <ArrowRight className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

const Landing = () => {
  const [activeTab, setActiveTab] = useState("monthly");
  const { theme, toggleTheme } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Add click/touch outside handler
  useEffect(() => {
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      // Don't close if clicking/touching the menu button
      if (menuButtonRef.current?.contains(event.target as Node)) {
        return;
      }
      
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    // Add appropriate event listeners based on device type
    if ('ontouchstart' in window) {
      // Mobile device - use touch events
      document.addEventListener('touchstart', handleOutside);
      return () => {
        document.removeEventListener('touchstart', handleOutside);
      };
    } else {
      // Desktop device - use click events
      document.addEventListener('mousedown', handleOutside);
      return () => {
        document.removeEventListener('mousedown', handleOutside);
      };
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 fixed top-0 left-0 right-0 z-30 w-full">
        <div className="flex h-16 items-center justify-between px-6 max-w-7xl mx-auto">
          {/* Brand section */}
          <div className="flex items-center gap-2">
            <div className="size-10 rounded-full bg-primary flex items-center justify-center">
              <img src={theme === 'dark' ? logoDark : logoLight} alt="Logo" className="size-6" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-lg">TodoFlow</span>
              <span className="text-xs font-medium bg-[#0e1729] dark:bg-white text-white dark:text-[#0e1729] px-3 py-0.5 rounded-full">Beta</span>
            </div>
          </div>
          
          {/* Mobile menu button */}
          <button 
            ref={menuButtonRef}
            className="md:hidden p-2 rounded-md hover:bg-muted/50 transition-colors duration-200"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <motion.div 
                initial={{ opacity: 0, rotate: -45 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 45 }}
                transition={{ duration: 0.2 }}
                className="relative w-6 h-6"
              >
                <motion.div 
                  className="absolute top-1/2 left-0 w-full h-0.5 bg-foreground"
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 45 }}
                  transition={{ duration: 0.2 }}
                />
                <motion.div 
                  className="absolute top-1/2 left-0 w-full h-0.5 bg-foreground"
                  initial={{ rotate: 0 }}
                  animate={{ rotate: -45 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>
            ) : (
              <div className="space-y-1.5">
                <div className="w-6 h-0.5 bg-foreground"></div>
                <div className="w-6 h-0.5 bg-foreground"></div>
                <div className="w-6 h-0.5 bg-foreground"></div>
              </div>
            )}
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6 text-sm">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">How It Works</a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
            <a href="#testimonials" className="text-muted-foreground hover:text-foreground transition-colors">Testimonials</a>
            <a href="#faq" className="text-muted-foreground hover:text-foreground transition-colors">FAQ</a>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              className="size-9 rounded-full"
              onClick={toggleTheme}
            >
              {theme === 'light' ? (
                <Moon className="h-[1.2rem] w-[1.2rem]" />
              ) : (
                <Sun className="h-[1.2rem] w-[1.2rem]" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>
            <Link to="/sign-in">
              <Button variant="ghost" className="hover:bg-primary/5">Log in</Button>
            </Link>
            <Link to="/sign-up">
              <Button className="rounded-full px-4">Get Started</Button>
            </Link>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              ref={mobileMenuRef}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="md:hidden absolute top-16 left-0 right-0 bg-background border-b border-border/40 overflow-hidden"
            >
              <motion.div 
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="flex flex-col p-4 space-y-3"
              >
                <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors py-1.5">Features</a>
                <a href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors py-1.5">How It Works</a>
                <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors py-1.5">Pricing</a>
                <a href="#testimonials" className="text-muted-foreground hover:text-foreground transition-colors py-1.5">Testimonials</a>
                <a href="#faq" className="text-muted-foreground hover:text-foreground transition-colors py-1.5">FAQ</a>
                <div className="flex items-center gap-2 pt-3 border-t border-border/40">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Toggle theme"
                    className="size-9 rounded-full"
                    onClick={toggleTheme}
                  >
                    {theme === 'light' ? (
                      <Moon className="h-[1.2rem] w-[1.2rem]" />
                    ) : (
                      <Sun className="h-[1.2rem] w-[1.2rem]" />
                    )}
                    <span className="sr-only">Toggle theme</span>
                  </Button>
                  <Link to="/sign-in" className="flex-1">
                    <Button variant="ghost" className="w-full hover:bg-primary/5">Log in</Button>
                  </Link>
                  <Link to="/sign-up" className="flex-1">
                    <Button className="w-full rounded-full">Get Started</Button>
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero section - adjust top margin to account for fixed header */}
      <section className="mt-16 py-12 sm:py-20 px-4 sm:px-6 md:px-10 lg:py-32 flex flex-col items-center text-center max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-8"
        >
          <Badge className="mb-3 sm:mb-4 text-xs sm:text-sm px-2 sm:px-3 py-0.5 bg-primary/10 text-primary border-primary/20">
            Welcome to a more productive life
          </Badge>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 tracking-tight">
            Stay on <span className="text-primary relative">
              Track
              <motion.span 
                className="absolute -bottom-1 left-0 w-full h-1 bg-primary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ delay: 0.8, duration: 0.5 }}
              />
            </span>, Be <span className="text-primary">Productive</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
            TodoFlow is a powerful productivity platform that helps you manage tasks, collaborate with your team, and achieve your goals with ease.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
            <Link to="/sign-up" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto gap-2 group">
                Start for free 
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <a href="#features" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 group">
                Explore features 
                <ArrowDown className="h-4 w-4 group-hover:translate-y-1 transition-transform" />
              </Button>
            </a>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="rounded-xl overflow-hidden shadow-2xl border border-border/40 w-full max-w-5xl hover:shadow-primary/10 transition-all duration-500 mx-4 sm:mx-0"
        >
          <div className="bg-background border-b border-border/60 p-2 sm:p-3 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-red-500"></div>
              <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-yellow-500"></div>
              <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500"></div>
            </div>
            <div className="flex-1 text-center text-xs text-muted-foreground">TodoFlow Dashboard</div>
          </div>
          
          <div className="bg-background p-3 sm:p-4 flex flex-col md:flex-row gap-3 sm:gap-4">
            {/* Sidebar mockup */}
            <div className="w-full md:w-48 flex-shrink-0 bg-muted/40 rounded-md p-2 sm:p-3">
              <div className="h-6 sm:h-8 w-24 sm:w-32 bg-primary/20 rounded-md mb-3 sm:mb-4"></div>
              <div className="space-y-1.5 sm:space-y-2">
                {["Dashboard", "Tasks", "Calendar", "Analytics", "Teams"].map((item, i) => (
                  <div key={i} className={`h-6 sm:h-8 rounded-md px-2 sm:px-3 flex items-center text-xs sm:text-sm ${i === 0 ? 'bg-primary/20 text-primary font-medium' : 'hover:bg-muted transition-colors cursor-pointer'}`}>
                    {item}
                  </div>
                ))}
              </div>
            </div>
            
            {/* Main content mockup */}
            <div className="flex-1 space-y-3 sm:space-y-4">
              {/* Header */}
              <div className="flex justify-between items-center">
                <div className="h-6 sm:h-8 w-32 sm:w-48 bg-muted/70 rounded-md"></div>
                <div className="flex gap-1.5 sm:gap-2">
                  <div className="h-6 sm:h-8 w-6 sm:w-8 bg-muted/70 rounded-full"></div>
                  <div className="h-6 sm:h-8 w-16 sm:w-24 bg-muted/70 rounded-md"></div>
                </div>
              </div>
              
              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                {[
                  { label: "Total Tasks", value: "24", color: "bg-blue-500/20" },
                  { label: "Completed", value: "18", color: "bg-green-500/20" },
                  { label: "In Progress", value: "4", color: "bg-yellow-500/20" },
                  { label: "Pending", value: "2", color: "bg-red-500/20" }
                ].map((stat, i) => (
                  <div key={i} className={`rounded-lg p-2 sm:p-3 ${stat.color}`}>
                    <div className="text-xs sm:text-sm font-medium text-muted-foreground">{stat.label}</div>
                    <div className="text-lg sm:text-2xl font-bold">{stat.value}</div>
                  </div>
                ))}
              </div>
              
              {/* Chart mockup */}
              <div className="h-32 sm:h-48 bg-muted/30 rounded-lg p-2 sm:p-4 flex items-end gap-1 sm:gap-2">
                {[40, 65, 35, 85, 50, 70, 60].map((height, i) => (
                  <div key={i} className="h-full flex-1 flex flex-col justify-end">
                    <div 
                      className="bg-primary/80 rounded-t-sm hover:bg-primary transition-colors"
                      style={{ height: `${height}%` }}
                    ></div>
                    <div className="text-[10px] sm:text-xs text-center mt-1 text-muted-foreground">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Task list mockup */}
              <div className="rounded-lg border border-border/60 overflow-hidden">
                <div className="bg-muted/30 p-2 sm:p-3 border-b border-border/60 flex justify-between items-center">
                  <div className="text-sm sm:text-base font-medium">Recent Tasks</div>
                  <div className="h-4 sm:h-6 w-12 sm:w-16 bg-muted/50 rounded-md"></div>
                </div>
                <div className="divide-y divide-border/60">
                  {[
                    { title: "Create project presentation", status: "bg-green-500", priority: "High" },
                    { title: "Review marketing materials", status: "bg-yellow-500", priority: "Medium" },
                    { title: "Update user documentation", status: "bg-blue-500", priority: "Low" },
                    { title: "Schedule team meeting", status: "bg-green-500", priority: "Medium" },
                  ].map((task, i) => (
                    <div key={i} className="p-2 sm:p-3 hover:bg-muted/20 transition-colors flex items-center justify-between">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className={`h-2 w-2 sm:h-3 sm:w-3 rounded-full ${task.status}`}></div>
                        <div className="text-xs sm:text-sm">{task.title}</div>
                      </div>
                      <div className="text-[10px] sm:text-xs bg-muted/50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-muted-foreground">
                        {task.priority}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features section */}
      <section id="features" className="py-12 sm:py-20 px-4 sm:px-6 md:px-10 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-16">
            <Badge className="mb-3 sm:mb-4 text-xs sm:text-sm px-2 sm:px-3 py-0.5 bg-primary/10 text-primary border-primary/20">
              Features
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Everything you need to stay productive</h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              Powerful tools designed to boost your productivity and streamline your workflow.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
                viewport={{ once: true }}
              >
                <FeatureCard feature={feature} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* How it works section */}
      <section id="how-it-works" className="py-12 sm:py-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-16">
            <Badge className="mb-3 sm:mb-4 text-xs sm:text-sm px-2 sm:px-3 py-0.5 bg-primary/10 text-primary border-primary/20">
              How It Works
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Four simple steps to perfect organization</h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              TodoFlow's intuitive workflow makes task management effortless.
            </p>
          </div>
          
          <div className="relative">
            <div className="absolute top-12 left-0 right-0 h-1 bg-primary/20 hidden lg:block"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {howItWorks.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.15, duration: 0.4 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  <Card className="h-full border-t-4 border-t-primary hover:shadow-lg transition-all duration-300">
                    <div className="absolute -top-6 sm:-top-8 left-1/2 -translate-x-1/2 size-12 sm:size-16 rounded-full bg-background border-4 border-primary flex items-center justify-center text-xl sm:text-2xl font-bold">
                      {index + 1}
                    </div>
                    <CardContent className="pt-10 sm:pt-12 p-4 sm:p-6 flex flex-col h-full text-center">
                      <h3 className="text-lg sm:text-xl font-bold mb-2">{step.title}</h3>
                      <p className="text-sm sm:text-base text-muted-foreground">{step.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
      
      {/* Time-saving section */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 md:px-10 bg-muted/30">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-8 sm:gap-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="flex-1 text-center lg:text-left"
          >
            <Badge className="mb-3 sm:mb-4 text-xs sm:text-sm px-2 sm:px-3 py-0.5 bg-primary/10 text-primary border-primary/20">
              Save time
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">Focus on what matters most</h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-4 sm:mb-6">
              Our intelligent task management system helps you prioritize tasks, set realistic deadlines, and track your progress.
            </p>
            <ul className="space-y-3 sm:space-y-4">
              {[
                "Reduce time spent on task organization by 40%",
                "Smart reminders keep you on track",
                "Custom views for different work styles",
                "Seamless integration with your existing tools"
              ].map((item, i) => (
                <motion.li 
                  key={i} 
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.3 }}
                  viewport={{ once: true }}
                >
                  <Check className="h-4 w-4 sm:h-5 sm:w-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-sm sm:text-base">{item}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="flex-1 w-full flex justify-center"
          >
            <div className="relative w-full max-w-md aspect-square rounded-full bg-primary/5 flex items-center justify-center">
              <div className="absolute inset-4 rounded-full border-4 border-dashed border-primary/20 animate-[spin_40s_linear_infinite]"></div>
              <div className="relative z-10 h-24 sm:h-32 w-24 sm:w-32 rounded-full bg-background/95 flex items-center justify-center">
                <Clock className="h-8 sm:h-12 w-8 sm:w-12 text-primary" />
              </div>
              {[1, 2, 3, 4].map((_, i) => (
                <div 
                  key={i}
                  className="absolute h-12 sm:h-16 w-12 sm:w-16 rounded-full bg-card shadow-lg border flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
                  style={{
                    transform: `rotate(${i * 90}deg) translateX(140px)`,
                  }}
                >
                  {(() => {
                    const FeatureIcon = features[i].icon;
                    return <FeatureIcon className="h-4 sm:h-6 w-4 sm:w-6 text-primary" />;
                  })()}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
      
      {/* Pricing section */}
      <section id="pricing" className="py-12 sm:py-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-16">
            <Badge className="mb-3 sm:mb-4 text-xs sm:text-sm px-2 sm:px-3 py-0.5 bg-primary/10 text-primary border-primary/20">
              Pricing
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Simple, transparent pricing</h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-6 sm:mb-8 px-4">
              Choose the plan that's right for you or your team.
            </p>
            
            <div className="flex justify-center mb-6 sm:mb-8">
              <Tabs 
                defaultValue="monthly" 
                value={activeTab} 
                onValueChange={setActiveTab}
                className="w-full sm:w-fit"
              >
                <TabsList className="grid grid-cols-2 w-full sm:w-fit">
                  <TabsTrigger value="monthly">Monthly</TabsTrigger>
                  <TabsTrigger value="yearly">
                    Yearly <Badge className="ml-2 bg-primary/20 text-primary">Save 20%</Badge>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
                viewport={{ once: true }}
              >
                <PricingCard plan={{
                  ...plan,
                  price: activeTab === "yearly" 
                    ? plan.price === "$0" 
                      ? "$0" 
                      : `$${(parseFloat(plan.price.replace("$", "")) * 0.8).toFixed(2)}`
                    : plan.price,
                  period: activeTab === "yearly" ? "per year" : plan.period
                }} />
              </motion.div>
            ))}
          </div>
          
          <div className="mt-8 sm:mt-12 text-center">
            <p className="text-sm sm:text-base text-muted-foreground">
              All plans include a 14-day free trial. No credit card required.
            </p>
          </div>
        </div>
      </section>
      
      {/* Testimonials */}
      <section id="testimonials" className="py-12 sm:py-20 px-4 sm:px-6 md:px-10 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-16">
            <Badge className="mb-3 sm:mb-4 text-xs sm:text-sm px-2 sm:px-3 py-0.5 bg-primary/10 text-primary border-primary/20">
              Testimonials
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Loved by productivity enthusiasts</h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              See what our users are saying about their experience with TodoFlow.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
                viewport={{ once: true }}
              >
                <Card className="h-full hover:shadow-md transition-all duration-300">
                  <CardContent className="p-4 sm:p-6 flex flex-col h-full">
                    <div className="flex items-center gap-1 mb-2 sm:mb-3">
                      {Array(5).fill(0).map((_, i) => (
                        <Star key={i} className={`h-3 w-3 sm:h-4 sm:w-4 ${i < testimonial.stars ? 'text-yellow-500 fill-yellow-500' : 'text-muted'}`} />
                      ))}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm sm:text-base md:text-lg italic mb-3 sm:mb-4">"{testimonial.quote}"</p>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 mt-3 sm:mt-4">
                      <img 
                        src={testimonial.avatar} 
                        alt={testimonial.author} 
                        className="h-8 w-8 sm:h-10 sm:w-10 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${testimonial.author.split(',')[0]}&background=random`;
                        }}
                      />
                      <p className="font-medium text-xs sm:text-sm">{testimonial.author}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* FAQ section */}
      <section id="faq" className="py-12 sm:py-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-16">
            <Badge className="mb-3 sm:mb-4 text-xs sm:text-sm px-2 sm:px-3 py-0.5 bg-primary/10 text-primary border-primary/20">
              FAQ
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Frequently asked questions</h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              Everything you need to know about TodoFlow.
            </p>
          </div>
          
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-left text-sm sm:text-base font-medium">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-xs sm:text-sm text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          
          <div className="mt-8 sm:mt-12 p-4 sm:p-6 bg-muted/40 rounded-lg text-center">
            <HelpCircle className="h-8 w-8 sm:h-10 sm:w-10 mx-auto mb-3 sm:mb-4 text-primary" />
            <h3 className="text-lg sm:text-xl font-bold mb-2">Still have questions?</h3>
            <p className="text-sm sm:text-base text-muted-foreground mb-3 sm:mb-4">
              Can't find the answer you're looking for? Please chat with our friendly support team.
            </p>
            <Button variant="outline" className="gap-2">
              Contact Support <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
      
      {/* CTA section */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 md:px-10 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">Ready to boost your productivity?</h2>
          <p className="text-base sm:text-lg md:text-xl opacity-90 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
            Start organizing your tasks today and join thousands of users who have transformed their productivity with TodoFlow.
          </p>
          <Link to="/sign-up">
            <Button size="lg" variant="secondary" className="gap-2 bg-background/95 text-primary hover:bg-background/90 w-full sm:w-auto">
              Get started for free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <p className="mt-4 text-xs sm:text-sm opacity-80">
            No credit card required · Free plan available · Cancel anytime
          </p>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-8 sm:py-10 px-4 sm:px-6 md:px-10 bg-background border-t">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {/* Brand section - full width on mobile */}
            <div className="col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="size-7 rounded-full bg-primary flex items-center justify-center">
                  <img src={theme === 'dark' ? logoDark : logoLight} alt="Logo" className="size-4" />
                </div>
                <span className="font-semibold">TodoFlow</span>
              </div>
              <p className="text-sm text-muted-foreground">
                The intelligent task management platform that helps you stay organized and productive.
              </p>
            </div>

            {/* Product links */}
            <div>
              <h3 className="font-medium mb-3">Product</h3>
              <ul className="space-y-2">
                {[
                  { label: "Features", href: "#features" },
                  { label: "Pricing", href: "#pricing" },
                  { label: "Integrations", href: "#" },
                  { label: "Changelog", href: "#" }
                ].map((item, i) => (
                  <li key={i}>
                    <a 
                      href={item.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources links */}
            <div>
              <h3 className="font-medium mb-3">Resources</h3>
              <ul className="space-y-2">
                {[
                  { label: "Help Center", href: "#" },
                  { label: "Documentation", href: "#" },
                  { label: "Tutorials", href: "#" },
                  { label: "Blog", href: "#" }
                ].map((item, i) => (
                  <li key={i}>
                    <a 
                      href={item.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company links */}
            <div>
              <h3 className="font-medium mb-3">Company</h3>
              <ul className="space-y-2">
                {[
                  { label: "About", href: "#" },
                  { label: "Careers", href: "#" },
                  { label: "Contact", href: "#" },
                  { label: "Press", href: "#" }
                ].map((item, i) => (
                  <li key={i}>
                    <a 
                      href={item.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-border/40">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <span className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} TodoFlow. All rights reserved.
              </span>
              <div className="flex flex-wrap justify-center sm:justify-end items-center gap-4 sm:gap-6">
                {[
                  { label: "Privacy Policy", href: "#" },
                  { label: "Terms of Service", href: "#" },
                  { label: "Cookie Policy", href: "#" }
                ].map((item, i) => (
                  <a
                    key={i}
                    href={item.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing; 