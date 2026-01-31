import React, { useState, useEffect } from 'react';
import { Camera, Upload, Trash2, Search, DollarSign, Calendar, Tag, Filter, X, ChevronDown, Receipt, TrendingUp, PieChart, Download, LogOut, User } from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const TaxRebateApp = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [receipts, setReceipts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [isScanning, setIsScanning] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [currentView, setCurrentView] = useState('receipts');
  const [notification, setNotification] = useState(null);

  // Check authentication on mount
  useEffect(() => {
    checkAuth();
  }, []);

  // Load receipts and analytics when user is authenticated
  useEffect(() => {
    if (user) {
      loadReceipts();
      loadAnalytics();
    }
  }, [user, searchTerm, filterCategory]);

  const checkAuth = async () => {
    try {
      const response = await fetch(`${API_URL}/auth/user`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      setUser(null);
      setReceipts([]);
      setAnalytics(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const loadReceipts = async () => {
    try {
      const params = new URLSearchParams();
      if (filterCategory !== 'all') params.append('category', filterCategory);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`${API_URL}/api/receipts?${params}`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setReceipts(data);
      }
    } catch (error) {
      console.error('Failed to load receipts:', error);
    }
  };

  const loadAnalytics = async () => {
    try {
      const response = await fetch(`${API_URL}/api/analytics`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      showNotification('Please upload a valid image file', 'error');
      return;
    }

    setIsScanning(true);

    try {
      const formData = new FormData();
      formData.append('receipt', file);

      const response = await fetch(`${API_URL}/api/receipts`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        showNotification('Receipt scanned and saved successfully!');
        setShowUploadModal(false);
        loadReceipts();
        loadAnalytics();
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      showNotification('Failed to process receipt. Please try again.', 'error');
    } finally {
      setIsScanning(false);
    }
  };

  const deleteReceipt = async (id) => {
    try {
      const response = await fetch(`${API_URL}/api/receipts/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        showNotification('Receipt deleted successfully');
        setSelectedReceipt(null);
        loadReceipts();
        loadAnalytics();
      } else {
        throw new Error('Delete failed');
      }
    } catch (error) {
      console.error('Delete error:', error);
      showNotification('Failed to delete receipt', 'error');
    }
  };

  const exportData = async () => {
    try {
      const response = await fetch(`${API_URL}/api/export`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `tax-receipts-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        showNotification('Data exported successfully');
      }
    } catch (error) {
      console.error('Export error:', error);
      showNotification('Failed to export data', 'error');
    }
  };

  // Login Screen
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#f8fafc',
        fontFamily: '"Söhne", "SF Pro Display", -apple-system, system-ui, sans-serif'
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          border: '4px solid rgba(59, 130, 246, 0.2)',
          borderTop: '4px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: '"Söhne", "SF Pro Display", -apple-system, system-ui, sans-serif',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative elements */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
          filter: 'blur(60px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-10%',
          left: '-5%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, transparent 70%)',
          filter: 'blur(60px)'
        }} />

        <div style={{
          background: 'rgba(30, 41, 59, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          padding: '48px',
          maxWidth: '480px',
          width: '100%',
          margin: '20px',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          textAlign: 'center',
          position: 'relative',
          zIndex: 1
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            margin: '0 auto 24px',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 32px rgba(59, 130, 246, 0.4)'
          }}>
            <Receipt size={40} color="white" />
          </div>

          <h1 style={{
            margin: '0 0 12px 0',
            fontSize: '36px',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em'
          }}>
            Tax Rebate Manager
          </h1>
          
          <p style={{
            margin: '0 0 32px 0',
            color: '#94a3b8',
            fontSize: '16px',
            lineHeight: '1.6'
          }}>
            Track expenses, scan receipts with AI-powered OCR, and maximize your tax deductions
          </p>

          <button
            onClick={handleGoogleLogin}
            style={{
              width: '100%',
              padding: '16px 24px',
              background: 'white',
              border: 'none',
              borderRadius: '12px',
              color: '#1e293b',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              boxShadow: '0 4px 20px rgba(255,255,255,0.1)',
              transition: 'all 0.2s'
            }}
            onMouseOver={e => e.target.style.transform = 'translateY(-2px)'}
            onMouseOut={e => e.target.style.transform = 'translateY(0)'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div style={{
            marginTop: '32px',
            padding: '20px',
            background: 'rgba(59, 130, 246, 0.1)',
            borderRadius: '12px',
            border: '1px solid rgba(59, 130, 246, 0.2)'
          }}>
            <h3 style={{
              margin: '0 0 12px 0',
              fontSize: '14px',
              fontWeight: '600',
              color: '#60a5fa',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Features
            </h3>
            <ul style={{
              margin: 0,
              padding: 0,
              listStyle: 'none',
              color: '#94a3b8',
              fontSize: '14px',
              lineHeight: '1.8',
              textAlign: 'left'
            }}>
              <li>✓ AI-powered receipt scanning</li>
              <li>✓ Automatic expense categorization</li>
              <li>✓ Tax deduction calculations</li>
              <li>✓ Secure cloud storage</li>
              <li>✓ Analytics and insights</li>
            </ul>
          </div>
        </div>

        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Main application (same as before but with user info in header)
  const categories = [...new Set(receipts.map(r => r.category))];
  const totalSpent = analytics?.totals?.total_spent || 0;
  const totalDeductible = analytics?.totals?.total_deductible || 0;
  const totalReceipts = analytics?.totals?.total_receipts || 0;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
      fontFamily: '"Söhne", "SF Pro Display", -apple-system, system-ui, sans-serif',
      color: '#f8fafc',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative background elements */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        right: '-5%',
        width: '600px',
        height: '600px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-10%',
        left: '-5%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(168, 85, 247, 0.1) 0%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />

      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          background: notification.type === 'success' ? '#10b981' : '#ef4444',
          color: 'white',
          padding: '16px 24px',
          borderRadius: '12px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
          zIndex: 1000,
          animation: 'slideIn 0.3s ease-out',
          fontWeight: '500'
        }}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div style={{
        padding: '32px 48px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(10px)',
        background: 'rgba(15, 23, 42, 0.8)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{
              margin: 0,
              fontSize: '32px',
              fontWeight: '700',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.02em'
            }}>
              Tax Rebate Manager
            </h1>
            <p style={{ margin: '8px 0 0 0', color: '#94a3b8', fontSize: '14px' }}>
              Welcome back, {user.name}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {/* User Profile */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 16px',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              {user.profilePicture ? (
                <img 
                  src={user.profilePicture} 
                  alt={user.name}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%'
                  }}
                />
              ) : (
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <User size={16} color="white" />
                </div>
              )}
              <span style={{ fontSize: '14px', fontWeight: '500' }}>{user.name}</span>
            </div>

            <button
              onClick={() => setCurrentView('receipts')}
              style={{
                padding: '10px 20px',
                background: currentView === 'receipts' ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                border: currentView === 'receipts' ? '1px solid #3b82f6' : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#f8fafc',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
            >
              <Receipt size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
              Receipts
            </button>
            
            <button
              onClick={() => setCurrentView('analytics')}
              style={{
                padding: '10px 20px',
                background: currentView === 'analytics' ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                border: currentView === 'analytics' ? '1px solid #3b82f6' : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#f8fafc',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
            >
              <TrendingUp size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
              Analytics
            </button>
            
            <button
              onClick={() => setShowUploadModal(true)}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                border: 'none',
                borderRadius: '10px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                boxShadow: '0 4px 20px rgba(59, 130, 246, 0.4)',
                transition: 'all 0.2s'
              }}
              onMouseOver={e => e.target.style.transform = 'translateY(-2px)'}
              onMouseOut={e => e.target.style.transform = 'translateY(0)'}
            >
              <Upload size={16} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Upload Receipt
            </button>

            <button
              onClick={handleLogout}
              style={{
                padding: '10px 16px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                color: '#ef4444',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ padding: '32px 48px', position: 'relative', zIndex: 1 }}>
        {currentView === 'receipts' ? (
          <>
            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '16px',
                padding: '24px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: 'rgba(59, 130, 246, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Receipt size={20} color="#3b82f6" />
                  </div>
                  <span style={{ color: '#94a3b8', fontSize: '14px', fontWeight: '500' }}>Total Receipts</span>
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#f8fafc' }}>{totalReceipts}</div>
              </div>

              <div style={{
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '16px',
                padding: '24px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: 'rgba(168, 85, 247, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <DollarSign size={20} color="#a855f7" />
                  </div>
                  <span style={{ color: '#94a3b8', fontSize: '14px', fontWeight: '500' }}>Total Spent</span>
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#f8fafc' }}>${parseFloat(totalSpent).toFixed(2)}</div>
              </div>

              <div style={{
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '16px',
                padding: '24px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: 'rgba(16, 185, 129, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <TrendingUp size={20} color="#10b981" />
                  </div>
                  <span style={{ color: '#94a3b8', fontSize: '14px', fontWeight: '500' }}>Tax Deductible</span>
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#10b981' }}>${parseFloat(totalDeductible).toFixed(2)}</div>
              </div>
            </div>

            {/* Search and Filter Bar */}
            <div style={{
              display: 'flex',
              gap: '12px',
              marginBottom: '24px',
              flexWrap: 'wrap',
              alignItems: 'center'
            }}>
              <div style={{ flex: '1', minWidth: '250px', position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  placeholder="Search receipts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 12px 12px 42px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>
              
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{
                  padding: '12px 36px 12px 14px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  color: '#f8fafc',
                  fontSize: '14px',
                  cursor: 'pointer',
                  outline: 'none',
                  appearance: 'none',
                  backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath fill=\'%2394a3b8\' d=\'M6 9L1 4h10z\'/%3E%3C/svg%3E")',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 12px center'
                }}
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                ))}
              </select>

              <button
                onClick={exportData}
                style={{
                  padding: '12px 20px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  color: '#f8fafc',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Download size={16} />
                Export
              </button>
            </div>

            {/* Receipts Grid */}
            {receipts.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '80px 20px',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '16px',
                border: '1px dashed rgba(255,255,255,0.1)'
              }}>
                <Receipt size={64} style={{ color: '#475569', marginBottom: '16px' }} />
                <h3 style={{ color: '#94a3b8', fontSize: '18px', fontWeight: '500', margin: '0 0 8px 0' }}>
                  No receipts found
                </h3>
                <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>
                  Upload your first receipt to get started
                </p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '20px'
              }}>
                {receipts.map(receipt => (
                  <div
                    key={receipt.id}
                    onClick={() => setSelectedReceipt(receipt)}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '16px',
                      padding: '20px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                    onMouseOver={e => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.3)';
                      e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      padding: '4px 10px',
                      background: 'rgba(59, 130, 246, 0.2)',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: '600',
                      color: '#60a5fa',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      {receipt.category}
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <h3 style={{
                        margin: '0 0 4px 0',
                        fontSize: '18px',
                        fontWeight: '600',
                        color: '#f8fafc',
                        paddingRight: '80px'
                      }}>
                        {receipt.merchant_name}
                      </h3>
                      <p style={{
                        margin: 0,
                        fontSize: '13px',
                        color: '#94a3b8',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <Calendar size={14} />
                        {new Date(receipt.date).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>

                    <div style={{
                      padding: '12px 0',
                      borderTop: '1px solid rgba(255,255,255,0.1)',
                      borderBottom: '1px solid rgba(255,255,255,0.1)',
                      marginBottom: '12px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ color: '#94a3b8', fontSize: '13px' }}>Total Amount</span>
                        <span style={{ color: '#f8fafc', fontSize: '16px', fontWeight: '700' }}>
                          ${parseFloat(receipt.total_amount).toFixed(2)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#94a3b8', fontSize: '13px' }}>Tax Deductible</span>
                        <span style={{ color: '#10b981', fontSize: '14px', fontWeight: '600' }}>
                          ${parseFloat(receipt.tax_deductible).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {receipt.items?.length || 0} item{receipt.items?.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          /* Analytics View */
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '24px', color: '#f8fafc' }}>
              Spending Analytics
            </h2>
            
            {analytics?.byCategory && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                {analytics.byCategory.map(({ category, total, count }) => (
                  <div key={category} style={{
                    background: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '16px',
                    padding: '24px'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '12px'
                    }}>
                      <span style={{
                        color: '#f8fafc',
                        fontSize: '16px',
                        fontWeight: '600',
                        textTransform: 'capitalize'
                      }}>
                        {category}
                      </span>
                      <span style={{ color: '#3b82f6', fontSize: '20px', fontWeight: '700' }}>
                        ${parseFloat(total).toFixed(2)}
                      </span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '6px',
                      background: 'rgba(255,255,255,0.1)',
                      borderRadius: '3px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${(total / totalSpent) * 100}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                        borderRadius: '3px',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                    <div style={{ marginTop: '8px', fontSize: '12px', color: '#94a3b8' }}>
                      {((total / totalSpent) * 100).toFixed(1)}% of total • {count} receipt{count !== 1 ? 's' : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {analytics?.byMonth && analytics.byMonth.length > 0 && (
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '16px',
                padding: '24px'
              }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#f8fafc' }}>
                  Monthly Breakdown
                </h3>
                {analytics.byMonth.map(({ month, total, count }) => (
                  <div key={month} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 0',
                    borderBottom: '1px solid rgba(255,255,255,0.05)'
                  }}>
                    <div>
                      <span style={{ color: '#94a3b8', fontSize: '14px' }}>{month}</span>
                      <span style={{ color: '#64748b', fontSize: '12px', marginLeft: '12px' }}>
                        {count} receipt{count !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <span style={{ color: '#f8fafc', fontSize: '16px', fontWeight: '600' }}>
                      ${parseFloat(total).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }} onClick={() => !isScanning && setShowUploadModal(false)}>
          <div style={{
            background: '#1e293b',
            borderRadius: '20px',
            padding: '32px',
            maxWidth: '500px',
            width: '100%',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: '#f8fafc' }}>
                Upload Receipt
              </h2>
              {!isScanning && (
                <button
                  onClick={() => setShowUploadModal(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer',
                    padding: '8px'
                  }}
                >
                  <X size={24} />
                </button>
              )}
            </div>

            {isScanning ? (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  border: '4px solid rgba(59, 130, 246, 0.2)',
                  borderTop: '4px solid #3b82f6',
                  borderRadius: '50%',
                  margin: '0 auto 20px',
                  animation: 'spin 1s linear infinite'
                }} />
                <p style={{ color: '#94a3b8', fontSize: '16px', margin: 0 }}>
                  Processing receipt with AI...
                </p>
              </div>
            ) : (
              <div>
                <label style={{
                  display: 'block',
                  padding: '60px 20px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '2px dashed rgba(59, 130, 246, 0.5)',
                  borderRadius: '12px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                  onMouseOver={e => {
                    e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
                    e.currentTarget.style.borderColor = '#3b82f6';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
                  }}
                >
                  <Camera size={48} style={{ color: '#3b82f6', marginBottom: '16px' }} />
                  <div style={{ color: '#f8fafc', fontSize: '16px', fontWeight: '500', marginBottom: '8px' }}>
                    Click to upload receipt image
                  </div>
                  <div style={{ color: '#64748b', fontSize: '13px' }}>
                    PNG, JPG, or WEBP (max 5MB)
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                </label>

                <p style={{
                  marginTop: '20px',
                  padding: '16px',
                  background: 'rgba(59, 130, 246, 0.1)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  borderRadius: '10px',
                  color: '#94a3b8',
                  fontSize: '13px',
                  lineHeight: '1.6'
                }}>
                  <strong style={{ color: '#3b82f6' }}>AI-Powered OCR:</strong> Our advanced AI will automatically extract merchant name, date, items, amounts, and categorize your receipt for tax purposes.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Receipt Detail Modal */}
      {selectedReceipt && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px',
          overflowY: 'auto'
        }} onClick={() => setSelectedReceipt(null)}>
          <div style={{
            background: '#1e293b',
            borderRadius: '20px',
            padding: '32px',
            maxWidth: '700px',
            width: '100%',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            maxHeight: '90vh',
            overflowY: 'auto'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '24px' }}>
              <div>
                <h2 style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: '600', color: '#f8fafc' }}>
                  {selectedReceipt.merchant_name}
                </h2>
                <div style={{ display: 'flex', gap: '16px', color: '#94a3b8', fontSize: '14px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={16} />
                    {new Date(selectedReceipt.date).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Tag size={16} />
                    {selectedReceipt.category}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '8px'
                }}
              >
                <X size={24} />
              </button>
            </div>

            {selectedReceipt.image_data && (
              <div style={{
                marginBottom: '24px',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <img 
                  src={selectedReceipt.image_data} 
                  alt="Receipt"
                  style={{ width: '100%', display: 'block' }}
                />
              </div>
            )}

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px',
              marginBottom: '24px'
            }}>
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>Total Amount</div>
                <div style={{ color: '#f8fafc', fontSize: '28px', fontWeight: '700' }}>
                  ${parseFloat(selectedReceipt.total_amount).toFixed(2)}
                </div>
              </div>
              <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid rgba(16, 185, 129, 0.2)'
              }}>
                <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>Tax Deductible</div>
                <div style={{ color: '#10b981', fontSize: '28px', fontWeight: '700' }}>
                  ${parseFloat(selectedReceipt.tax_deductible).toFixed(2)}
                </div>
              </div>
            </div>

            {selectedReceipt.items && selectedReceipt.items.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#f8fafc' }}>
                  Items
                </h3>
                <div style={{
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                  {selectedReceipt.items.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '14px 18px',
                        borderBottom: index < selectedReceipt.items.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none'
                      }}
                    >
                      <span style={{ color: '#f8fafc', fontSize: '14px' }}>{item.name}</span>
                      <span style={{ color: '#94a3b8', fontSize: '14px', fontWeight: '600' }}>
                        ${parseFloat(item.price).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '4px' }}>Tax Amount</div>
                <div style={{ color: '#f8fafc', fontSize: '16px', fontWeight: '600' }}>
                  ${parseFloat(selectedReceipt.tax_amount || 0).toFixed(2)}
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '4px' }}>Payment Method</div>
                <div style={{ color: '#f8fafc', fontSize: '16px', fontWeight: '600', textTransform: 'capitalize' }}>
                  {selectedReceipt.payment_method}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this receipt?')) {
                  deleteReceipt(selectedReceipt.id);
                }
              }}
              style={{
                width: '100%',
                padding: '14px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '10px',
                color: '#ef4444',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <Trash2 size={16} />
              Delete Receipt
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default TaxRebateApp;
