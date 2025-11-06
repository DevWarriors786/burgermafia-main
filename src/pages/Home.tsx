import { Link } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Check, Shield, Truck, Clock, Heart, Calendar, User } from 'lucide-react';
import { mockBlogPosts, mockServices, mockTestimonials } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { Banner } from '../types';
import Homeimage from './Blog-2.jpg'

const Home = () => {
  const [heroBanner, setHeroBanner] = useState<Banner | null>(null);
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { HomeBanner, BlogForUser } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch banner data
        const bannerData = await HomeBanner();
        setHeroBanner(bannerData);
        
        // Fetch blog posts
        const blogResponse = await BlogForUser();
        if (blogResponse) {
          setBlogPosts(blogResponse);
        } else {
          setBlogPosts(mockBlogPosts);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        // Use mock data in case of error
        setBlogPosts(mockBlogPosts);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [HomeBanner, BlogForUser]);

  // Function to get the correct image URL for blog posts
  const getBlogImageUrl = (post) => {
    // If post.image is a full URL, use it directly
    if (post.image && (post.image.startsWith('http://') || post.image.startsWith('https://'))) {
      return post.image;
    }
    // If post.image is a relative path, prepend the storage URL
    else if (post.image) {
      return `http://localhost:8000/storage/${post.image}`;
    }
    // If no image is provided, use a default
    else {
      return '/default-blog-image.jpg';
    }
  };

  const getBackgroundImageUrl = () => {
    if (heroBanner?.image) {
      // If the banner image is a full URL, use it directly
      if (heroBanner.image.startsWith('http')) {
        return heroBanner.image;
      }
      // If it's a stored filename, prepend the storage path
      return `http://localhost:8000/storage/${heroBanner.image}`;
    }
    // Fallback to your local image
    return Homeimage;
  };

  // Show loading state or placeholder while data is being fetched
  if (loading) {
    return (
      <div className="min-h-screen bg-white text-[#E43A3A] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#E43A3A] mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#333]">
      {/* Hero Section */}
      <section 
        className="relative h-[70vh] flex items-center justify-center bg-cover bg-center bg-fixed"
        style={{ backgroundImage: `url(${getBackgroundImageUrl()})` }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="absolute inset-0 bg-[#E43A3A] bg-opacity-10"></div>
        
        <motion.div
          className="relative z-10 text-center text-white max-w-4xl mx-auto px-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.h1
            className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            {heroBanner?.title || 'Welcome to the Burger Mafia'}
          </motion.h1>
          
          <motion.p
            className="text-xl md:text-2xl mb-8 text-white font-medium"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            {heroBanner?.subtitle || "Where every bite is an offer you can't refuse"}
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
           <Link
            to="/collaboration"
            style={{ backgroundColor: "#E43A3A", color: "#fff" }}
            className="inline-flex items-center px-8 py-4 rounded-full text-lg font-bold transition-all duration-300 transform hover:scale-105 hover:shadow-2xl"
          >
            Franchise with Us
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-[#333] mb-4">
              Our <span style={{ color: '#E43A3A' }}>Premium</span> Services
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We go the extra mile to ensure your dining experience is exceptional
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {mockServices.map((service, index) => (
              <motion.div
                key={service.id}
                className="bg-gray-50 p-8 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                whileHover={{ scale: 1.03 }}
              >
                <div className="text-[#E43A3A] mb-4">
                  {service.icon === 'check' && <Check className="w-8 h-8" />}
                  {service.icon === 'shield' && <Shield className="w-8 h-8" />}
                  {service.icon === 'truck' && (
                    <div className="w-8 h-8 relative mr-auto">
                      <div className="absolute left-0 top-0 flex flex-col items-start">
                        <div className="flex space-x-1 mb-0.5 ml-2.5">
                          <div className="w-0.5 h-2 bg-[#E43A3A] rounded-full opacity-70 animate-[pulse_2s_infinite]"></div>
                          <div className="w-0.5 h-1.5 bg-[#E43A3A] rounded-full opacity-70 animate-[pulse_2.5s_infinite]"></div>
                        </div>
                        <div className="relative">
                          <div className="w-5 h-2.5 bg-[#E43A3A] rounded-t-full border border-[#E43A3A]">
                            <div className="absolute -left-1 -top-0.5 w-1.5 h-2 bg-[#E43A3A] rounded-l-full"></div>
                            <div className="absolute -right-1 -top-0.5 w-1.5 h-2 bg-[#E43A3A] rounded-r-full"></div>
                          </div>
                          <div className="w-6 h-0.5 bg-[#E43A3A] mt-0.5 rounded-sm"></div>
                        </div>
                      </div>
                    </div>
                  )}
                  {service.icon === 'clock' && <Clock className="w-8 h-8" />}
                </div>
                <h3 className="text-xl font-bold text-[#333] mb-3">{service.title}</h3>
                <p className="text-gray-600">{service.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Blogs Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-[#333] mb-4">
              Latest from the <span style={{ color: '#E43A3A' }}>Family</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Stay updated with our latest offers, news, and mouth-watering content
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {blogPosts.slice(0, 4).map((blog, index) => (
              <motion.div
                key={blog.id || index}
                className="bg-gray-50 rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="relative">
                  <img
                    src={getBlogImageUrl(blog)}
                    alt={blog.blog_name || blog.title}
                    className="w-full h-48 object-cover"
                    onError={(e) => {
                      e.target.src = '/default-blog-image.jpg';
                    }}
                  />
                  <div className="absolute top-4 right-4 bg-[#E43A3A] text-white px-3 py-1 rounded-full text-sm font-bold">
                    <Star className="w-4 h-4 inline mr-1" />
                    Featured
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center text-sm text-gray-500 mb-2">
                    <span>
                      {blog.created_at 
                        ? new Date(blog.created_at).toLocaleDateString() 
                        : blog.date || new Date().toLocaleDateString()
                      }
                    </span>
                    <span className="mx-2">•</span>
                    <span>{blog.readTime || '3 min'} read</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#333] mb-2 line-clamp-2">
                    {blog.blog_name || blog.title}
                  </h3>
                  <p className="text-[#E43A3A] font-semibold mb-3">
                    {blog.offerName || 'Latest Offer'}
                  </p>
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {blog.content || blog.excerpt || 'learn more to discover the full story...'}
                  </p>
                  <Link
                  to="https://www.instagram.com/burger_mafia_2023/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-[#E43A3A] font-medium hover:text-[#c62a2a] transition-colors"
                >
                  Learn More about us
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="text-center mt-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <Link
              to="/blog"
              style={{ backgroundColor: "#E43A3A", color: "#fff" }}
              className="inline-flex items-center px-8 py-4 rounded-full text-lg font-bold hover:bg-[#c62a2a] transition-all duration-300 transform hover:scale-105"
            >
              View All Posts
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-[#333] mb-4">
              What Our <span style={{ color: '#E43A3A' }}>Family</span> Says
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Don't just take our word for it - hear from our satisfied customers
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mockTestimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                className="bg-white p-8 rounded-xl shadow-md border border-gray-200"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
              >
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i}
                      className={`w-5 h-5 ${i < testimonial.rating ? 'text-[#E43A3A] fill-[#E43A3A]' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <p className="text-gray-600 italic mb-6">"{testimonial.comment}"</p>
                <div className="flex items-center">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover mr-4"
                  />
                  <div>
                    <h4 className="font-bold text-[#333]">{testimonial.name}</h4>
                    <p className="text-gray-500 text-sm">{testimonial.location}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Feedback Form */}
          <motion.div
            className="mt-20 bg-white rounded-xl shadow-xl overflow-hidden border border-gray-200"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="md:flex">
              <div className="md:w-1/2 bg-[#E43A3A] p-12 flex flex-col justify-center">
                <h3 className="text-3xl font-bold text-white mb-4">Share Your Experience</h3>
                <p className="text-white mb-6">
                  We value your feedback to help us improve and serve you better
                </p>
                <div className="flex items-center">
                  <Heart className="w-8 h-8 text-white mr-4" />
                  <span className="text-xl font-bold text-white">Thank You!</span>
                </div>
              </div>
              <div className="md:w-1/2 p-12 bg-white">
                <form>
                  <div className="mb-6">
                    <label htmlFor="name" className="block text-gray-600 font-medium mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E43A3A] focus:border-transparent text-[#333]"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="mb-6">
                    <label htmlFor="email" className="block text-gray-600 font-medium mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E43A3A] focus:border-transparent text-[#333]"
                      placeholder="john@example.com"
                    />
                  </div>
                  <div className="mb-6">
                    <label htmlFor="rating" className="block text-gray-600 font-medium mb-2">
                      Rating
                    </label>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <React.Fragment key={star}>
                          <input
                            type="radio"
                            id={`star${star}`}
                            name="rating"
                            value={star}
                            className="hidden"
                          />
                          <label
                            htmlFor={`star${star}`}
                            className="cursor-pointer text-gray-300 hover:text-[#E43A3A]"
                          >
                            <Star className="w-8 h-8" />
                          </label>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                  <div className="mb-6">
                    <label htmlFor="feedback" className="block text-gray-600 font-medium mb-2">
                      Your Feedback
                    </label>
                    <textarea
                      id="feedback"
                      rows="4"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E43A3A] focus:border-transparent text-[#333]"
                      placeholder="Share your experience with us..."
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    style={{ backgroundColor: "#E43A3A", color: "#fff" }}
                    className="w-full py-4 px-6 rounded-lg font-bold hover:bg-[#c62a2a] transition-colors duration-300"
                  >
                    Submit Feedback
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-white text-[#333] py-20 border-t border-gray-200">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Join the Burger Mafia Family</h2>
            <p className="text-xl text-gray-600 mb-8">
              Experience the difference that quality ingredients and family recipes make
            </p>
            <Link
              to="/menu"
              style={{ backgroundColor: "#E43A3A", color: "#fff" }}
              className="inline-flex items-center px-8 py-4 rounded-full text-lg font-bold hover:bg-[#c62a2a] transition-all duration-300 transform hover:scale-105"
            >
              View Our Menu
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;