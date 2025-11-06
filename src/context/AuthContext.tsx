// AuthContext.tsx (fixed implementation)
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Product, User, BlogPost, Banner } from '../types';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
  fetchProducts: () => Promise<Product[] | null>;
  Productforuser: () => Promise<Product[] | null>;
  fetchBanner: () => Promise<Banner | null>;
  HomeBanner :() => Promise<Banner | null> ;
  UpdateBanner: (formData: FormData) => Promise<Banner | null>;
  createProduct: (data: Omit<Product, 'id' | 'createdAt'>) => Promise<boolean>;
  updateProduct: (id: string, data: Partial<Product>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  updateProductCustom: (id: string, data: Partial<Product>) => Promise<boolean>;
  // Blog-related functions
  fetchBlogs: () => Promise<BlogPost[] | null>;
  BlogForUser: () => Promise<BlogPost[] | null>;
  getBlog: (id: string) => Promise<BlogPost | null>;
  createBlog: (data: { blog_name: string; imageFile: File }) => Promise<boolean>;
  updateBlog: (id: string, data: { blog_name?: string; imageFile?: File }) => Promise<boolean>;
  deleteBlog: (id: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const API_BASE = `${API_BASE_URL}/admin/products`;
  const API_BASE_BLOG = `${API_BASE_URL}/admin/blogs`;

  // Improved headers function that checks for token existence
  const getAuthHeaders = (): { headers: HeadersInit } => {
    const token = localStorage.getItem('burger-mafia-token');
    if (!token) {
      throw new Error('No authentication token found');
    }
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      }
    };
  };

  // Enhanced API request handler with token refresh
  const authFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
    try {
      // First attempt with current token
      const { headers } = getAuthHeaders();
      let response = await fetch(url, { ...options, headers: { ...headers, ...options.headers } });

      // If unauthorized, try refreshing token
      if (response.status === 401) {
        const refreshResponse = await fetch(`${API_BASE_URL}/refresh-token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: localStorage.getItem('burger-mafia-token') }),
        });

        if (refreshResponse.ok) {
          const { token: newToken } = await refreshResponse.json();
          localStorage.setItem('burger-mafia-token', newToken);
          
          // Retry with new token
          const newHeaders = {
            ...headers,
            'Authorization': `Bearer ${newToken}`
          };
          response = await fetch(url, { ...options, headers: newHeaders });
        } else {
          // Refresh failed - clear token and user
          localStorage.removeItem('burger-mafia-token');
          setUser(null);
          throw new Error('Session expired. Please login again.');
        }
      }

      return response;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  };

  // Verify token & fetch user on mount
  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('burger-mafia-token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await authFetch(`${API_BASE_URL}/user`);
        if (!response.ok) throw new Error('Token verification failed');

        const userData = await response.json();
        setUser({
          id: userData.id,
          username: userData.name,
          role: 'admin',
        });
      } catch (error) {
        console.error('Token verification error:', error);
        localStorage.removeItem('burger-mafia-token');
      } finally {
        setIsLoading(false);
      }
    };

    verifyToken();
  }, []);

  // Auth functions
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) return false;

      const { token } = await response.json();
      localStorage.setItem('burger-mafia-token', token);

      // Fetch user data with new token
      const userResponse = await authFetch(`${API_BASE_URL}/user`);
      const userData = await userResponse.json();
      
      setUser({ 
        id: userData.id, 
        username: userData.name, 
        role: 'admin' 
      });
      
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authFetch(`${API_BASE_URL}/admin/logout`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('burger-mafia-token');
      setUser(null);
    }
  };

  // Product API calls with improved error handling
  const fetchProducts = async (): Promise<Product[] | null> => {
    try {
      const response = await authFetch(API_BASE);
      if (!response.ok) throw new Error('Failed to fetch products');
      
      const data = await response.json();
      // Extract the products array from the paginated response
      return data.data || [];
    } catch (error) {
      console.error('Fetch products error:', error);
      return null;
    }
  };

  const HomeBanner = async (): Promise<Banner | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/banner`);
      
      if (!response.ok) {
        if (response.status === 404) {
          // Banner doesn't exist yet, return null
          return null;
        }
        throw new Error('Failed to fetch banner');
      }
      
      const data = await response.json();
      // The backend returns a single banner object, not an array
      console.log(data);
      return data;
    } catch (error) {
      console.error('Fetch banner error:', error);
      return null;
    }
  };

  const fetchBanner = async (): Promise<Banner | null> => {
    try {
      const response = await authFetch(`${API_BASE_URL}/admin/banner`);
      
      if (!response.ok) {
        if (response.status === 404) {
          // Banner doesn't exist yet, return null
          return null;
        }
        throw new Error('Failed to fetch banner');
      }
      
      const data = await response.json();
      // The backend returns a single banner object, not an array
      return data;
    } catch (error) {
      console.error('Fetch banner error:', error);
      return null;
    }
  };

  const UpdateBanner = async (formData: FormData): Promise<Banner | null> => {
    try {
      const token = localStorage.getItem('burger-mafia-token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${API_BASE_URL}/admin/banner`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type when sending FormData
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update banner');
      }
      
      const data = await response.json();
      
      // The backend returns the updated banner object directly, not an array
      return data.data || data;
    } catch (error) {
      console.error('Update banner error:', error);
      toast.error('Failed to update banner');
      throw error; // Re-throw to handle in the component
    }
  };

  const Productforuser = async (): Promise<Product[] | null> => {
     try {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    // console.log(data);
    return data || [];
    } catch (error) {
      console.error('Fetch products error:', error);
      return null;
    }
  };

  const BlogForUser = async (): Promise<BlogPost[] | null> => {
     try {
    const response = await fetch(`${API_BASE_URL}/blogs`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log(data);
    return data || [];
    } catch (error) {
      console.error('Fetch products error:', error);
      return null;
    }
  };

  const createProduct = async (formData: FormData): Promise<boolean> => {
    try {
      const token = localStorage.getItem('burger-mafia-token');
      const response = await fetch(`${API_BASE}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to create product');
      }

      const product = await response.json();
      console.log('Product created successfully:', product);
      return true;
    } catch (error) {
      console.error('Create product error:', error);
      toast.error('Failed to create product');
      return false;
    }
  };

  const updateProduct = async (id: string, data: Partial<Product> & { imageFile?: File }): Promise<boolean> => {
    try {
      const formData = new FormData();
      
      // Append updated fields
      if (data.name) formData.append('name', data.name);
      if (data.price) formData.append('price', data.price.toString());
      if (data.description) formData.append('description', data.description);
      if (data.category) formData.append('category', data.category.toLowerCase());
      
      // Handle image file
      if (data.imageFile) {
        formData.append('image', data.imageFile);
      }

      // Use POST method with _method=PUT for Laravel compatibility
      formData.append('_method', 'PUT');

      const response = await authFetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('burger-mafia-token')}`,
        },
        body: formData
      });

      return response.ok;
    } catch (error) {
      console.error('Update product error:', error);
      return false;
    }
  };

  const deleteProduct = async (id: string): Promise<boolean> => {
    try {
      const response = await authFetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch (error) {
      console.error('Delete product error:', error);
      return false;
    }
  };

  const updateProductCustom = async (id: string, data: Partial<Product>): Promise<boolean> => {
    try {
      const response = await authFetch(`${API_BASE_URL}/admin/updateproduct/${id}`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return response.ok;
    } catch (error) {
      console.error('Custom update product error:', error);
      return false;
    }
  };

  // Blog API calls
  const fetchBlogs = async (): Promise<BlogPost[] | null> => {
    try {
      const response = await authFetch(API_BASE_BLOG);
      if (!response.ok) throw new Error('Failed to fetch blogs');
      
      const data = await response.json();
      
      // Extract the data array from paginated response and transform
      const blogsData = data.data || [];
      
      return blogsData.map((blog: any) => ({
        ...blog,
        created_at: blog.created_at
      }));
    } catch (error) {
      console.error('Fetch blogs error:', error);
      return null;
    }
  };

  const getBlog = async (id: string): Promise<BlogPost | null> => {
    try {
      const response = await authFetch(`${API_BASE_BLOG}/${id}`);
      if (!response.ok) throw new Error('Failed to fetch blog');
      
      const blogData = await response.json();
      
      return {
        ...blogData,
        created_at: blogData.created_at
      };
    } catch (error) {
      console.error('Get blog error:', error);
      return null;
    }
  };

  const createBlog = async (data: { blog_name: string; imageFile: File }): Promise<boolean> => {
    try {
      const formData = new FormData();
      formData.append('blog_name', data.blog_name);
      formData.append('image', data.imageFile);

      const response = await authFetch(API_BASE_BLOG, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Create blog failed:', errorData);
        
        if (errorData.error) {
          Object.entries(errorData.error).forEach(([field, errors]) => {
            if (Array.isArray(errors)) {
              errors.forEach(error => toast.error(`${field}: ${error}`));
            }
          });
        }
        return false;
      }

      return true;
    } catch (error) {
      console.error('Create blog error:', error);
      toast.error('Network error while creating blog');
      return false;
    }
  };

  const updateBlog = async (id: string, data: { blog_name?: string; imageFile?: File }): Promise<boolean> => {
    try {
      const formData = new FormData();
      
      // Append updated fields if provided
      if (data.blog_name) formData.append('blog_name', data.blog_name);
      
      // Handle image file
      if (data.imageFile) {
        formData.append('image', data.imageFile);
      }

      const response = await authFetch(`${API_BASE_BLOG}/${id}`, {
        method: 'PUT',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Update blog failed:', errorData);
        
        if (errorData.error) {
          Object.entries(errorData.error).forEach(([field, errors]) => {
            if (Array.isArray(errors)) {
              errors.forEach(error => toast.error(`${field}: ${error}`));
            }
          });
        }
        return false;
      }

      return true;
    } catch (error) {
      console.error('Update blog error:', error);
      toast.error('Network error while updating blog');
      return false;
    }
  };

  const deleteBlog = async (id: string): Promise<boolean> => {
    try {
      const response = await authFetch(`${API_BASE_BLOG}/${id}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch (error) {
      console.error('Delete blog error:', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isLoading,
        fetchProducts,
        createProduct,
        updateProduct,
        Productforuser,
        fetchBanner,
        HomeBanner,
        UpdateBanner,
        deleteProduct,
        BlogForUser,
        updateProductCustom,
        fetchBlogs,
        getBlog,
        createBlog,
        updateBlog,
        deleteBlog,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};