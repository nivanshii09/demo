import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  GraduationCap, Users, BookOpen, CalendarCheck, BarChart3, Shield,
  CheckCircle, Star, ArrowRight, ChevronDown, Mail, Phone, MapPin
} from 'lucide-react';

const features = [
  { icon: Users, title: 'Student Management', desc: 'Complete student profiles, records, and tracking in one place.' },
  { icon: BookOpen, title: 'Course Management', desc: 'Organize courses, assign faculty, and manage enrollments.' },
  { icon: CalendarCheck, title: 'Attendance Tracking', desc: 'Daily attendance marking with real-time percentage calculations.' },
  { icon: BarChart3, title: 'Marks & Grades', desc: 'Record exams, calculate grades, and generate CGPA reports.' },
  { icon: Shield, title: 'Fee Management', desc: 'Track payments, generate invoices, and manage financial records.' },
  { icon: Star, title: 'Analytics Dashboard', desc: 'Visual insights with charts and metrics for better decisions.' },
];

const stats = [
  { value: '10,000+', label: 'Students Managed' },
  { value: '500+', label: 'Institutions' },
  { value: '99.9%', label: 'Uptime' },
  { value: '50+', label: 'Countries' },
];

const testimonials = [
  { name: 'Dr. Sarah Mitchell', role: 'Dean of Engineering, MIT', text: 'EduManage transformed how we handle student records. The dashboard gives us instant insights.' },
  { name: 'Prof. James Chen', role: 'HOD Computer Science', text: 'The attendance module alone saved us hours of manual work every week. Highly recommended.' },
  { name: 'Maria Garcia', role: 'University Administrator', text: 'Finally a system that\'s both powerful and easy to use. Our staff adopted it in days, not weeks.' },
];

const faqs = [
  { q: 'How do I get started?', a: 'Simply register an admin account, set up your institution, and start adding students and courses.' },
  { q: 'Is my data secure?', a: 'Absolutely. We use enterprise-grade encryption, role-based access, and comply with major data regulations.' },
  { q: 'Can students access their own records?', a: 'Yes. Students get their own dashboard to view attendance, marks, fees, and profile information.' },
  { q: 'Does it support multiple departments?', a: 'Yes. You can manage multiple departments, semesters, and courses all from one admin dashboard.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-xl">EduManage</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#about" className="hover:text-foreground transition-colors">About</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
            <a href="#contact" className="hover:text-foreground transition-colors">Contact</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login"><Button variant="ghost" size="sm">Log in</Button></Link>
            <Link to="/register"><Button size="sm">Get Started</Button></Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-violet-500/5" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Star className="w-4 h-4" /> Trusted by 500+ Institutions
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold tracking-tight text-foreground">
              The Modern Way to{' '}
              <span className="text-primary">Manage Students</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              A complete student management system for modern educational institutions. Track attendance, manage courses, record marks, and handle fees — all in one beautiful platform.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register"><Button size="lg" className="text-base px-8 gap-2">Start Free Trial <ArrowRight className="w-4 h-4" /></Button></Link>
              <a href="#features"><Button variant="outline" size="lg" className="text-base px-8">See Features</Button></a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
                <p className="text-3xl lg:text-4xl font-heading font-bold text-primary">{s.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold">Everything You Need</h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">Powerful tools designed for educational institutions of all sizes.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card rounded-2xl p-6 border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <f.icon className="w-6 h-6 text-primary group-hover:text-primary-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-6">Built for Modern Education</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                EduManage was created to solve the real challenges faced by educational institutions. From small schools to large universities, our platform scales to meet your needs.
              </p>
              <div className="space-y-3">
                {['Role-based access for admins and students', 'Real-time analytics and reporting', 'Secure data management with encryption', 'Mobile-friendly responsive design'].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-card rounded-2xl border border-border p-8 shadow-lg">
              <div className="grid grid-cols-2 gap-6">
                {[{ v: '99.9%', l: 'System Uptime' }, { v: '< 100ms', l: 'Response Time' }, { v: '256-bit', l: 'Encryption' }, { v: '24/7', l: 'Support' }].map((s, i) => (
                  <div key={i} className="text-center p-4 bg-muted/50 rounded-xl">
                    <p className="text-2xl font-heading font-bold text-primary">{s.v}</p>
                    <p className="text-xs text-muted-foreground mt-1">{s.l}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold">What Educators Say</h2>
            <p className="mt-3 text-muted-foreground">Trusted by leading institutions worldwide.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-card rounded-2xl p-6 border border-border">
                <div className="flex gap-1 mb-4">{[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}</div>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-heading font-bold text-primary text-sm">
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-muted/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <motion.details key={i} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
                className="bg-card rounded-xl border border-border p-5 group">
                <summary className="flex items-center justify-between cursor-pointer font-medium list-none">
                  {f.q}
                  <ChevronDown className="w-5 h-5 text-muted-foreground group-open:rotate-180 transition-transform" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
              </motion.details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold">Get in Touch</h2>
            <p className="mt-3 text-muted-foreground">Have questions? We'd love to hear from you.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              { icon: Mail, label: 'Email', value: 'support@edumanage.com' },
              { icon: Phone, label: 'Phone', value: '+1 (555) 123-4567' },
              { icon: MapPin, label: 'Address', value: '123 Education Ave, CA' },
            ].map((c, i) => (
              <div key={i} className="text-center bg-card rounded-2xl p-6 border border-border">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <c.icon className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm font-medium">{c.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{c.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-heading font-bold">EduManage</span>
            </div>
            <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} EduManage. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}