import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, Send, Heart, ChefHat, Store } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const Contact = () => {
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/contact`, formData);

      if (response.data.status) {
        toast.success('🍔 Message sent! The family will get back to you soon!');
        setFormData({
          customer_name: '',
          customer_phone: '',
          customer_email: '',
          message: ''
        });
      } else {
        throw new Error('Failed to submit form');
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        // Handle validation errors from Laravel
        if (error.response.status === 422 && error.response.data.errors) {
          const errors = error.response.data.errors;
          Object.keys(errors).forEach(key => {
            toast.error(errors[key][0]);
          });
        } else {
          toast.error(error.response.data.message || 'Oops! Something went wrong. Please try again.');
        }
      } else {
        toast.error('Oops! Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      icon: Phone,
      title: 'Call the Family',
      details: '+91 89714 44404',
      description: 'Mon-Sun: 10 AM - 6 PM',
      color: '#FF6B6B'
    },
    {
      icon: Mail,
      title: 'Send a Message',
      details: 'info@burgermafia.com',
      description: 'We reply within 24 hours',
      color: '#4ECDC4'
    },
    {
      icon: MapPin,
      title: 'Visit Our HQ',
      details: '25, 4th Block, Maya Mayuram, Ayyappanagar, Der Layout, Hoodi Main Road, KR Puram, Bangalore',
      description: 'Come see where the magic happens',
      color: '#45B7D1'
    },
    {
      icon: Clock,
      title: 'Operating Hours',
      details: 'Mon-Sun: 10 AM - 11 PM',
      description: 'Always ready to serve',
      color: '#F9A826'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-r from-red-600/5 to-red-800/10"></div>
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-red-600/10"></div>
      
      {/* Floating burger elements */}
      <motion.div 
        className="absolute top-1/4 left-4 md:left-10 text-3xl md:text-5xl opacity-10"
        animate={{
          y: [0, -20, 0],
          rotate: [0, 10, -10, 0]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        🍔
      </motion.div>
      <motion.div 
        className="absolute bottom-1/3 right-8 md:right-20 text-3xl md:text-4xl opacity-10"
        animate={{
          y: [0, 15, 0],
          rotate: [0, -15, 15, 0]
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5
        }}
      >
        🍟
      </motion.div>

      {/* Hero Section */}
      <section className="relative py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            className="inline-flex items-center justify-center mb-4"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mr-3">
              <Heart className="h-6 w-6 text-red-600" fill="#E43A3A" />
            </div>
            <span className="text-red-600 font-semibold">We'd Love to Hear From You</span>
          </motion.div>
          
          <motion.h1
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-gray-800 to-red-600"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            Connect With <span className="text-red-600">Burger Mafia</span>
          </motion.h1>
          <motion.p
            className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            Got questions, feedback, or just want to say hello? We're here to listen and serve you better.
          </motion.p>
        </div>
      </section>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div
            className="bg-white rounded-3xl shadow-2xl p-6 border border-gray-100 relative overflow-hidden h-fit"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Decorative corner */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-50 rounded-bl-full"></div>
            
            <div className="flex items-center mb-5">
              <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center mr-3">
                <Send className="h-5 w-5 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Send us a <span className="text-red-600">Message</span>
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4 relative">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="customer_name" className="block text-sm font-medium text-gray-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    id="customer_name"
                    name="customer_name"
                    value={formData.customer_name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:border-red-600 focus:ring-0 transition-all duration-300 hover:border-red-200 focus:outline-none focus:shadow-outline-red"
                    placeholder="Enter your full name"
                    aria-label="Your full name"
                    aria-required="true"
                  />
                </div>

                <div>
                  <label htmlFor="customer_phone" className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    id="customer_phone"
                    name="customer_phone"
                    value={formData.customer_phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:border-red-600 focus:ring-0 transition-all duration-300 hover:border-red-200 focus:outline-none focus:shadow-outline-red"
                    placeholder="+91 "
                    pattern="[+0-9\s\-\(\)]{10,}"
                    title="Please enter a valid phone number"
                    aria-label="Phone number"
                    aria-required="true"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="customer_email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  id="customer_email"
                  name="customer_email"
                  value={formData.customer_email}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:border-red-600 focus:ring-0 transition-all duration-300 hover:border-red-200 focus:outline-none focus:shadow-outline-red"
                  placeholder="your@email.com"
                  aria-label="Email address"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:border-red-600 focus:ring-0 transition-all duration-300 resize-none hover:border-red-200 focus:outline-none focus:shadow-outline-red"
                  placeholder="Tell us what's on your mind..."
                  aria-label="Your message"
                  aria-required="true"
                />
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3 px-5 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center space-x-2 ${
                  isSubmitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'text-white bg-red-600 hover:bg-red-700 transform hover:scale-[1.02] shadow-lg hover:shadow-red-200'
                }`}
                whileTap={{ scale: 0.98 }}
                aria-label="Send message"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    <span>Send Message</span>
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* Contact Information */}
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-3xl p-6 text-white">
              <div className="flex items-center mb-4">
                <Store className="h-8 w-8 mr-3" />
                <h2 className="text-2xl font-bold">Our Location</h2>
              </div>
              <p className="mb-3">Visit us at our newly updated location:</p>
              <p className="font-medium text-base bg-white/10 p-4 rounded-xl">
                25, 4th Block, Maya Mayuram, Ayyappanagar, Der Layout, Hoodi Main Road, KR Puram, Bangalore
              </p>
            </div>

            <div>
              <div className="flex items-center mb-5">
                <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center mr-3">
                  <ChefHat className="h-5 w-5 text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Get in <span className="text-red-600">Touch</span>
                </h2>
              </div>
              <p className="text-gray-600 text-base mb-6">
                Whether you have a question about our menu, want to make a reservation, 
                or just want to share your experience, we'd love to hear from you.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {contactInfo.map((info, index) => (
                <motion.div
                  key={info.title}
                  className="bg-white rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  whileHover={{ y: -5 }}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div 
                        className="w-11 h-11 text-white rounded-xl flex items-center justify-center shadow-md"
                        style={{ backgroundColor: info.color }}
                      >
                        <info.icon className="h-6 w-6" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900 mb-1">{info.title}</h3>
                      <p className="text-gray-800 font-medium mb-1 text-sm">{info.details}</p>
                      <p className="text-gray-500 text-sm">{info.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Map placeholder */}
            <motion.div 
              className="bg-white rounded-2xl p-4 shadow-lg border border-gray-100"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div className="h-40 bg-gray-200 rounded-xl flex items-center justify-center">
                <MapPin className="h-8 w-8 text-red-600 mr-2" />
                <p className="text-gray-600 text-sm">Interactive Map Coming Soon</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Floating Burger Emoji */}
      <motion.div
        className="fixed bottom-8 right-8 text-4xl md:text-6xl cursor-pointer z-10"
        animate={{
          y: [0, -10, 0],
          rotate: [0, 5, -5, 0]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        whileHover={{ scale: 1.2 }}
        onClick={() => toast('🍔 Hungry? Check out our menu!')}
        role="button"
        aria-label="Check out our menu"
        tabIndex={0}
      >
        🍔
      </motion.div>
      
      {/* Custom CSS for focus styles */}
      <style jsx>{`
        .focus\\:shadow-outline-red:focus {
          box-shadow: 0 0 0 3px rgba(228, 58, 58, 0.2);
        }
      `}</style>
    </div>
  );
};

export default Contact;