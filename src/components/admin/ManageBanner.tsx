// ManageBanner.tsx (Karnataka theme)
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Save, Eye, Trash2, RotateCw, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Banner } from '../../types';

const ManageBanner = () => {
  const [banner, setBanner] = useState<Banner | null>(null);
  const [formData, setFormData] = useState({
    image: '',
    title: '',
    subtitle: '',
    created_at: '',
    updated_at: ''
  });
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { fetchBanner, UpdateBanner } = useAuth();

  // Karnataka theme colors
  const theme = {
    red: {
      primary: '#E43A3A', // Karnataka red
      dark: '#C22929',
      light: '#F56565'
    },
    white: '#FFFFFF',
    offWhite: '#F7FAFC',
    gray: {
      light: '#E2E8F0',
      medium: '#A0AEC0',
      dark: '#4A5568'
    }
  };

  // Fetch banner data on component mount
  useEffect(() => {
    const loadBanner = async () => {
      try {
        setIsLoading(true);
        const bannerData = await fetchBanner();
        
        if (bannerData) {
          // Set both banner state and formData
          setBanner(bannerData);
          setFormData({
            image: bannerData.image || '',
            title: bannerData.title || '',
            subtitle: bannerData.subtitle || '',
            created_at: bannerData.created_at || '',
            updated_at: bannerData.updated_at || ''
          });
        } else {
          // No banner exists yet
          setBanner(null);
          setFormData({
            image: '',
            title: '',
            subtitle: '',
            created_at: '',
            updated_at: ''
          });
        }
        
      } catch (error) {
        console.error('Error loading banner:', error);
        toast.error('Failed to load banner data');
      } finally {
        setIsLoading(false);
      }
    };

    loadBanner();
  }, []);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.subtitle.trim()) {
      newErrors.subtitle = 'Subtitle is required';
    }
    
    if (!formData.image) {
      newErrors.image = 'Image is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match('image.*')) {
      toast.error('Please upload an image file (JPEG, PNG, etc.)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setIsUploading(true);

    try {
      // For preview purposes, create a data URL
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        
        setFormData(prev => ({
          ...prev,
          image: imageUrl
        }));
        
        // Clear image error if it existed
        if (errors.image) {
          setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors.image;
            return newErrors;
          });
        }
        
        toast.success('Image ready for upload!');
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error('Failed to process image');
      console.error('Upload error:', error);
      setIsUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setIsSaving(true);
    
    try {
      // Create FormData object for the actual API call
      const apiFormData = new FormData();
      
      // Add text fields to FormData
      apiFormData.append('title', formData.title);
      apiFormData.append('subtitle', formData.subtitle);
      
      // If the image is a new upload (data URL), we need to convert it to a file
      if (formData.image.startsWith('data:')) {
        // Convert data URL to blob
        const response = await fetch(formData.image);
        const blob = await response.blob();
        
        // Create a file from the blob
        const file = new File([blob], 'banner-image.jpg', { type: 'image/jpeg' });
        apiFormData.append('image', file);
      } else if (formData.image !== banner?.image) {
        // If it's an existing image but different from current banner image
        apiFormData.append('image', formData.image);
      }
      
      // Call the UpdateBanner function with the FormData
      const updatedBanner = await UpdateBanner(apiFormData);
      
    if (updatedBanner) {
      setBanner(updatedBanner);
      setFormData(prev => ({
        ...prev,
        image: updatedBanner.image,
        title: updatedBanner.title,
        subtitle: updatedBanner.subtitle,
        updated_at: updatedBanner.updated_at
      }));
      
      toast.success('🎯 Homepage banner updated successfully!');
    }
  } catch (error) {
    console.error('Save error:', error);
    // Error message is already shown by UpdateBanner function
  } finally {
    setIsSaving(false);
  }
  };

  const handleReset = () => {
    if (banner && window.confirm('Are you sure you want to reset to the original banner?')) {
      setFormData({
        image: banner.image,
        title: banner.title,
        subtitle: banner.subtitle,
        created_at: banner.created_at,
        updated_at: banner.updated_at
      });
      setErrors({});
      toast.success('🔄 Banner reset to original!');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: theme.red.primary }}></div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: theme.offWhite, minHeight: '100vh', padding: '1rem' }}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: theme.red.dark }}>Manage Homepage Banner</h1>
          <p className="mt-2" style={{ color: theme.gray.dark }}>Update the main hero section of your homepage</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <motion.button
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2`}
            style={{ 
              backgroundColor: isPreviewMode ? theme.gray.light : theme.red.primary,
              color: isPreviewMode ? theme.gray.dark : theme.white
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Eye className="h-4 w-4" />
            <span>{isPreviewMode ? 'Edit Mode' : 'Preview'}</span>
          </motion.button>
          
          {banner && (
            <motion.button
              onClick={handleReset}
              className="px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
              style={{ 
                backgroundColor: theme.gray.light,
                color: theme.gray.dark
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Trash2 className="h-4 w-4" />
              <span>Reset</span>
            </motion.button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Panel */}
        <AnimatePresence mode="wait">
          {!isPreviewMode && (
            <motion.div
              className="rounded-xl shadow-lg p-6 md:p-8"
              style={{ backgroundColor: theme.white }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold mb-6" style={{ color: theme.red.dark }}>Banner Settings</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: theme.gray.dark }}>
                    Background Image
                  </label>
                  <div className="flex flex-col space-y-4">
                    <div className="relative group">
                      <div 
                        className={`w-full h-48 rounded-lg border-2 overflow-hidden flex items-center justify-center`}
                        style={{ 
                          borderColor: errors.image ? theme.red.primary : formData.image ? 'transparent' : theme.gray.light,
                          borderStyle: formData.image ? 'solid' : 'dashed',
                          backgroundColor: theme.offWhite
                        }}
                      >
                        {formData.image ? (
                          <img 
                            src={formData.image.startsWith('data:') ? formData.image : `http://localhost:8000/storage/${formData.image}`} 
                            alt="Current banner" 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center p-4">
                            <Upload className="h-10 w-10 mx-auto" style={{ color: theme.gray.medium }} />
                            <p className="mt-2" style={{ color: theme.gray.medium }}>No image selected</p>
                          </div>
                        )}
                        
                        {isUploading && (
                          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: theme.white }}></div>
                          </div>
                        )}
                      </div>
                      <div 
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        onClick={triggerFileInput}
                      >
                        <div className="rounded-lg p-2" style={{ backgroundColor: theme.red.dark }}>
                          <p className="text-sm text-white">Click to change image</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/*"
                        className="hidden"
                        aria-describedby={errors.image ? "image-error" : undefined}
                      />
                      <motion.button
                        type="button"
                        onClick={triggerFileInput}
                        className="flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                        style={{ 
                          backgroundColor: theme.offWhite,
                          color: theme.gray.dark
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        disabled={isUploading}
                      >
                        {isUploading ? (
                          <>
                            <RotateCw className="h-4 w-4 animate-spin" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" />
                            <span>Upload Image</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                    
                    {errors.image && (
                      <p className="text-sm flex items-center mt-1" style={{ color: theme.red.primary }}>
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {errors.image}
                      </p>
                    )}
                  </div>
                  <p className="text-xs mt-1" style={{ color: theme.gray.medium }}>
                    Recommended size: 1200x800px or larger (Max 5MB)
                  </p>
                </div>

                <div>
                  <label htmlFor="title" className="block text-sm font-medium mb-2" style={{ color: theme.gray.dark }}>
                    Main Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:border-transparent`}
                    style={{ 
                      borderColor: errors.title ? theme.red.primary : theme.gray.light,
                      focusRing: theme.red.primary
                    }}
                    placeholder="Enter main title"
                    aria-invalid={!!errors.title}
                    aria-describedby={errors.title ? "title-error" : undefined}
                  />
                  {errors.title && (
                    <p id="title-error" className="text-sm flex items-center mt-1" style={{ color: theme.red.primary }}>
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.title}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="subtitle" className="block text-sm font-medium mb-2" style={{ color: theme.gray.dark }}>
                    Subtitle
                  </label>
                  <textarea
                    id="subtitle"
                    name="subtitle"
                    value={formData.subtitle}
                    onChange={handleInputChange}
                    required
                    rows={3}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:border-transparent resize-none`}
                    style={{ 
                      borderColor: errors.subtitle ? theme.red.primary : theme.gray.light,
                      focusRing: theme.red.primary
                    }}
                    placeholder="Enter subtitle"
                    aria-invalid={!!errors.subtitle}
                    aria-describedby={errors.subtitle ? "subtitle-error" : undefined}
                  />
                  {errors.subtitle && (
                    <p id="subtitle-error" className="text-sm flex items-center mt-1" style={{ color: theme.red.primary }}>
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.subtitle}
                    </p>
                  )}
                </div>

                <motion.button
                  type="submit"
                  className="w-full py-3 rounded-lg font-bold transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ 
                    backgroundColor: theme.red.primary,
                    color: theme.white
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isUploading || isSaving}
                >
                  {isSaving ? (
                    <>
                      <RotateCw className="h-5 w-5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5" />
                      <span>Update Banner</span>
                    </>
                  )}
                </motion.button>
              </form>

              <div className="mt-8 p-4 rounded-lg" style={{ backgroundColor: theme.red.light + '20', border: `1px solid ${theme.red.light}` }}>
                <h3 className="font-medium mb-2 flex items-center" style={{ color: theme.red.dark }}>
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Tips for Great Banners:
                </h3>
                <ul className="text-sm space-y-1" style={{ color: theme.red.dark }}>
                  <li>• Use high-quality images that represent your brand</li>
                  <li>• Keep titles short and impactful (3-6 words)</li>
                  <li>• Make subtitles descriptive but concise</li>
                  <li>• Test on different devices to ensure readability</li>
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Preview Panel */}
        <motion.div
          className={`rounded-xl shadow-lg overflow-hidden ${isPreviewMode ? 'lg:col-span-2' : ''}`}
          style={{ backgroundColor: theme.white }}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="p-6 border-b" style={{ borderColor: theme.gray.light }}>
            <h3 className="text-xl font-bold" style={{ color: theme.red.dark }}>Live Preview</h3>
            <p className="text-sm mt-1" style={{ color: theme.gray.dark }}>
              See how your banner will look on the homepage
            </p>
          </div>
          
          <div 
            className={`relative bg-cover bg-center ${isPreviewMode ? 'h-96' : 'h-64'} flex items-center justify-center`}
            style={{ 
              backgroundImage: formData.image 
                ? `url(${formData.image.startsWith('data:') ? formData.image : `http://localhost:8000/storage/${formData.image}`})` 
                : 'none' 
            }}
          >
            {!formData.image && (
              <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: theme.gray.light }}>
                <p style={{ color: theme.gray.medium }}>No image selected</p>
              </div>
            )}
            
            <div className="absolute inset-0 bg-black bg-opacity-60"></div>
            <div className="absolute inset-0" style={{ backgroundColor: theme.red.primary, opacity: 0.2 }}></div>
            
            <div className="relative z-10 text-center text-white px-4">
              <h1 className={`font-bold mb-4 ${isPreviewMode ? 'text-4xl md:text-6xl' : 'text-2xl md:text-4xl'}`}>
                {formData.title || "Your Banner Title"}
              </h1>
              <p className={`font-medium ${isPreviewMode ? 'text-xl md:text-2xl' : 'text-lg'}`} style={{ color: theme.white }}>
                {formData.subtitle || "Your compelling subtitle goes here"}
              </p>
              {isPreviewMode && (
                <motion.div
                  className="mt-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <button className="px-8 py-3 rounded-full text-lg font-bold transition-colors" style={{ backgroundColor: theme.white, color: theme.red.primary }}>
                    Franchise with Us
                  </button>
                </motion.div>
              )}
            </div>
          </div>
          
          {!isPreviewMode && banner && (
            <div className="p-6" style={{ backgroundColor: theme.offWhite }}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm gap-2" style={{ color: theme.gray.dark }}>
                <span>Current Banner Image</span>
                <span>Last updated: {new Date(formData.updated_at).toLocaleDateString()}</span>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ManageBanner;