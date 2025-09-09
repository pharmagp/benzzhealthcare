import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import DashboardLayout from '../components/DashboardLayout';

const DashboardEmailTemplates = () => {
  const { user } = useAuth();
  const { showError, showSuccess } = useToast();
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    htmlContent: ''
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [previewMode, setPreviewMode] = useState('edit');
  const [previewData, setPreviewData] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileModal, setShowMobileModal] = useState(false);

  const fetchTemplates = useCallback(async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/email-templates`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        setTemplates(result.data || []);
      } else {
        showError('Failed to fetch email templates');
      }
    } catch (error) {
      showError('Error fetching email templates');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  // Mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Keyboard navigation for mobile modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showMobileModal && e.key === 'Escape') {
        closeMobileModal();
      }
    };

    if (showMobileModal) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [showMobileModal]);

  const checkPermission = (action = 'read') => {
    if (user?.role?.name?.toLowerCase() === 'admin' || user?.role?.name?.toLowerCase() === 'super admin') {
      return true;
    }
    
    if (user?.role?.permissions) {
      return user.role.permissions.some(permission => 
        permission.resource === 'email-templates' && 
        (permission.action === action || permission.action === 'manage')
      );
    }
    
    return false;
  };

  const canAccessEmailTemplates = () => checkPermission('read');
  const canEditEmailTemplates = () => checkPermission('manage');

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setFormData({
      subject: template.subject || '',
      htmlContent: template.htmlContent || '',
      changeDescription: ''
    });
    // Directly open in preview mode to show template content
    setIsEditing(false);
    setPreviewMode('preview');
    setPreviewData({
      subject: template.subject || '',
      htmlContent: template.htmlContent || ''
    });
    
    // Open mobile modal if on mobile device
    if (isMobile) {
      setShowMobileModal(true);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setPreviewMode('edit');
    setPreviewData(null);
  };

  const handleCancel = () => {
    if (selectedTemplate) {
      setFormData({
        subject: selectedTemplate.subject || '',
        htmlContent: selectedTemplate.htmlContent || ''
      });
      // Redirect to template preview page to maintain user context
      setIsEditing(false);
      setPreviewMode('preview');
      setPreviewData({
        subject: selectedTemplate.subject || '',
        htmlContent: selectedTemplate.htmlContent || ''
      });
    }
  };

  // Mobile modal handlers
  const closeMobileModal = () => {
    setShowMobileModal(false);
    setSelectedTemplate(null);
    setIsEditing(false);
    setPreviewData(null);
  };

  const handleMobileEdit = () => {
    setIsEditing(true);
    setPreviewMode('edit');
    setPreviewData(null);
  };

  const handleMobilePreview = () => {
    setIsEditing(false);
    setPreviewMode('preview');
    setPreviewData({
      subject: formData.subject || '',
      htmlContent: formData.htmlContent || ''
    });
  };

  const handleSave = async () => {
    if (!selectedTemplate) return;
    
    setSaving(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/email-templates/${selectedTemplate.templateType}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({
          subject: formData.subject,
          htmlContent: formData.htmlContent,
          changeDescription: formData.changeDescription
        })
      });

      if (response.ok) {
        const result = await response.json();
        const updatedTemplate = result.data;
        setTemplates(prev => prev.map(t => 
          t._id === selectedTemplate._id ? updatedTemplate : t
        ));
        setSelectedTemplate(updatedTemplate);
        // Switch to preview mode after saving
        setIsEditing(false);
        setPreviewMode('preview');
        setPreviewData({
          subject: formData.subject,
          htmlContent: formData.htmlContent
        });
        showSuccess('Template updated successfully!');
        
        // Close mobile modal after successful save
        if (isMobile) {
          setTimeout(() => {
            setShowMobileModal(false);
          }, 1500); // Give time to see the success message
        }
      } else {
        const errorData = await response.json();
        showError(errorData.message || 'Failed to update template');
      }
    } catch (error) {
      showError('Error updating template');
    } finally {
      setSaving(false);
    }
  };



  if (!canAccessEmailTemplates()) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600">You don't have permission to view email templates.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="w-full max-w-none px-4 sm:px-6 py-6 sm:py-8">
          {/* Enhanced Header */}
          <div className="mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-4 sm:p-6 lg:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent flex items-center">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mr-3 sm:mr-4 shadow-lg">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    Email Templates
                  </h1>
                  <p className="text-slate-600 mt-2 text-base sm:text-lg">Manage and customize your email communication templates</p>
                </div>
                <div className="hidden md:flex items-center space-x-4">
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-3 sm:px-4 py-2 rounded-xl border border-emerald-200">
                    <span className="text-emerald-700 font-medium">{templates.length} Templates</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Main Content Grid - Consistent Layout */}
          <div className="grid gap-6 lg:gap-8 transition-all duration-500 grid-cols-1 lg:grid-cols-[280px_1fr] xl:grid-cols-[320px_1fr] 2xl:grid-cols-[360px_1fr]">
            {/* Modern Template List Sidebar */}
            <div className="transition-all duration-500">
              <div className="bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/30 overflow-hidden">
                {/* Enhanced Header */}
                <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-6 relative overflow-hidden">
                  <div className="absolute inset-0 bg-black/10"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-xl font-bold text-white flex items-center">
                        <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center mr-3 backdrop-blur-sm">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        Email Templates
                      </h2>
                      <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                        <span className="text-white text-sm font-medium">{templates.length}</span>
                      </div>
                    </div>
                    <p className="text-white/90 text-sm font-medium">Select a template to customize</p>
                  </div>

                </div>

                {/* Enhanced Template Cards */}
                <div className="p-3 sm:p-4 max-h-[20rem] sm:max-h-[24rem] lg:max-h-[28rem] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  <div className="space-y-3">
                    {templates.map((template, index) => (
                      <div
                        key={template._id}
                        className={`group relative cursor-pointer rounded-2xl transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1 ${
                          selectedTemplate?._id === template._id 
                            ? 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-2 border-indigo-200 shadow-lg shadow-indigo-100/50' 
                            : 'bg-white hover:bg-gradient-to-br hover:from-gray-50 hover:to-blue-50/30 border border-gray-200/60 shadow-sm hover:shadow-lg hover:border-indigo-200/40'
                        }`}
                        onClick={() => handleTemplateSelect(template)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleTemplateSelect(template);
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-label={`Select ${template.templateType?.replace('-', ' ')} template`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        {/* Card Content */}
                        <div className="p-3 sm:p-4 lg:p-5">
                          {/* Mobile-optimized Header with Status and Type */}
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                              <div className={`relative w-3 h-3 sm:w-4 sm:h-4 rounded-full ${
                                template.isActive 
                                  ? 'bg-emerald-400 shadow-lg shadow-emerald-400/40' 
                                  : 'bg-gray-300'
                              }`}>
                                {template.isActive && (
                                  <div className="absolute inset-0 bg-emerald-400 rounded-full animate-ping opacity-75"></div>
                                )}
                                </div>
                              <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                selectedTemplate?._id === template._id
                                  ? 'bg-indigo-100 text-indigo-700'
                                  : 'bg-gray-100 text-gray-700 group-hover:bg-indigo-50 group-hover:text-indigo-600'
                              }`}>
                                {template.templateType?.replace('-', ' ').toUpperCase() || 'UNKNOWN'}
                              </div>
                            </div>
                            {selectedTemplate?._id === template._id ? (
                              <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            ) : isMobile && (
                              <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center group-hover:bg-indigo-100">
                                <svg className="w-3 h-3 text-gray-500 group-hover:text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                              </div>
                            )}
                          </div>

                          {/* Template Subject */}
                           <h3 className={`font-semibold mb-2 leading-tight ${
                             selectedTemplate?._id === template._id
                               ? 'text-gray-900'
                               : 'text-gray-800 group-hover:text-gray-900'
                           }`}>
                             {template.subject || 'No Subject'}
                           </h3>

                          {/* Metadata */}
                          <div className="flex items-center justify-between text-xs">
                            <div className={`flex items-center space-x-1 ${
                              selectedTemplate?._id === template._id
                                ? 'text-indigo-600'
                                : 'text-gray-500 group-hover:text-indigo-500'
                            }`}>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span className="font-medium">{new Date(template.lastModified).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}</span>
                            </div>
                            <div className={`flex items-center space-x-1 ${
                              selectedTemplate?._id === template._id
                                ? 'text-indigo-600'
                                : 'text-gray-500 group-hover:text-indigo-500'
                            }`}>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                              </svg>
                              <span className="font-medium">v{template.version || 1}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Empty State */}
                  {templates.length === 0 && (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <h3 className="text-gray-900 font-medium mb-1">No Templates Found</h3>
                      <p className="text-gray-500 text-sm">Email templates will appear here once created</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Enhanced Template Editor */}
            <div className="transition-all duration-500">
              {selectedTemplate && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
                  <div className="bg-gradient-to-r from-slate-800 to-slate-700 p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white capitalize flex items-center">
                          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </div>
                          {selectedTemplate.templateType?.replace('-', ' ') || 'Unknown'} Template
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2 text-slate-300">
                          <span className="flex items-center text-sm">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            Version {selectedTemplate.version}
                          </span>
                          <span className="flex items-center text-sm">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            {selectedTemplate.modifiedBy?.name || 'Unknown'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {canEditEmailTemplates() && (
                          <>
                            {isEditing ? (
                              <>
                                <button
                                  onClick={handleCancel}
                                  className="px-4 sm:px-6 py-2.5 text-sm font-medium text-white bg-gray-600 hover:bg-gray-700 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2 w-full sm:w-auto justify-center"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                  <span>Cancel</span>
                                </button>
                                {canEditEmailTemplates() && (
                                  <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="px-4 sm:px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 w-full sm:w-auto justify-center"
                                  >
                                  {saving ? (
                                    <>
                                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                      </svg>
                                      <span>Saving...</span>
                                    </>
                                  ) : (
                                    <>
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                      </svg>
                                      <span>Save</span>
                                    </>
                                  )}
                                </button>
                                )}
                              </>
                            ) : previewMode === 'preview' ? (
                              <>
                                {canEditEmailTemplates() && (
                                  <button
                                    onClick={handleEdit}
                                    className="px-4 sm:px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2 w-full sm:w-auto justify-center"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                    <span>Edit</span>
                                  </button>
                                )}
                              </>
                            ) : (
                              canEditEmailTemplates() && (
                                <button
                                  onClick={handleEdit}
                                  className="px-4 sm:px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2 w-full sm:w-auto justify-center"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                  <span>Edit</span>
                                </button>
                              )
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-8">
                    {previewMode === 'preview' && previewData ? (
                      /* Enhanced Preview Mode */
                      <div className="space-y-6 sm:space-y-8">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 sm:p-6 border border-blue-200">
                          <div className="flex items-center mb-4">
                            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z" />
                              </svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">Subject Preview</h3>
                            <div className="ml-auto">
                              <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg text-xs font-medium">
                                {String(previewData.subject).length} chars
                              </span>
                            </div>
                          </div>
                          <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
                            <p className="text-gray-900 font-medium text-lg break-words">{String(previewData.subject)}</p>
                          </div>
                        </div>
                        
                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4 sm:p-6 border border-purple-200">
                          <div className="flex items-center mb-4">
                            <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center mr-3">
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">Email Preview</h3>
                          </div>
                          <div className="bg-white rounded-2xl shadow-lg border border-purple-100 overflow-hidden">
                            {/* Preview Toolbar */}
                            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-4 sm:px-6 py-3 border-b border-gray-200 flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="hidden sm:flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                                </div>
                                <span className="text-sm font-medium text-gray-600">Email Preview</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                  </svg>
                                </button>
                                <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                            {/* Enhanced Preview Frame */}
                            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 sm:p-6">
                              <div className="bg-white rounded-xl shadow-inner border border-gray-200 overflow-hidden">
                                <iframe
                                  srcDoc={previewData.htmlContent}
                                  className="w-full h-[400px] sm:h-[500px] lg:h-[600px] xl:h-[700px] border-0"
                                  title="Email Preview"
                                  style={{
                                    background: 'white',
                                    borderRadius: '0.75rem'
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Enhanced Edit Mode */
                      <div className="space-y-8">
                        {/* Enhanced Subject Field */}
                        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 sm:p-6 border border-emerald-200">
                          <div className="flex items-center mb-4">
                            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center mr-3">
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z" />
                              </svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">Email Subject</h3>
                          </div>
                          {isEditing ? (
                            <div className="relative">
                              <input
                                type="text"
                                value={formData.subject}
                                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                                className="w-full px-4 py-3 bg-white border-2 border-emerald-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all duration-200 text-lg font-medium shadow-sm"
                                placeholder="Enter email subject..."
                              />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-emerald-100">
                              <p className="text-gray-900 font-medium text-lg">{formData.subject || 'No subject set'}</p>
                            </div>
                          )}
                        </div>

                        {/* Enhanced HTML Content Field */}
                        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-4 sm:p-6 border border-blue-200">
                          <div className="flex items-center mb-4">
                            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                              </svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">HTML Content</h3>
                          </div>
                          <div className="bg-white rounded-2xl shadow-lg border border-blue-100 overflow-hidden">
                            {isEditing ? (
                              <div className="relative">
                                <textarea
                                  value={formData.htmlContent}
                                  onChange={(e) => setFormData(prev => ({ ...prev, htmlContent: e.target.value }))}
                                  className="w-full px-4 py-4 border-0 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-blue-100 resize-none font-mono text-sm leading-relaxed min-h-[300px] sm:min-h-[400px] lg:min-h-[500px] xl:min-h-[600px]"
                                  placeholder="Enter email template content..."
                                  rows={12}
                                />
                                <div className="absolute top-4 right-4">
                                  <div className="bg-blue-100 text-blue-600 px-2 py-1 rounded-lg text-xs font-medium">
                                    HTML
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="p-6 bg-gray-50 min-h-[400px] sm:min-h-[500px] lg:min-h-[600px] xl:min-h-[700px]">
                                <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: formData.htmlContent || '<p class="text-gray-500 italic">No content set</p>' }} />
                              </div>
                            )}
                          </div>
                        </div>


                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            

          </div>
        </div>
      </div>

      {/* Mobile Full-Screen Modal */}
      {isMobile && showMobileModal && selectedTemplate && (
        <div className="fixed inset-0 z-50 bg-white">
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-700 p-4 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <button
                  onClick={closeMobileModal}
                  className="mr-3 p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div>
                  <h2 className="text-lg font-bold text-white capitalize">
                    {selectedTemplate.templateType?.replace('-', ' ') || 'Unknown'} Template
                  </h2>
                  <p className="text-slate-300 text-sm">Version {selectedTemplate.version}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {canEditEmailTemplates() && (
                  <>
                    {isEditing ? (
                      <>
                        <button
                          onClick={handleMobilePreview}
                          className="px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Preview</span>
                        </button>
                        <button
                          onClick={handleSave}
                          disabled={saving}
                          className="px-3 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-1"
                        >
                          {saving ? (
                            <>
                              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <span>Saving...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              <span>Save</span>
                            </>
                          )}
                        </button>
                      </>
                    ) : (
                      canEditEmailTemplates() && (
                        <button
                          onClick={handleMobileEdit}
                          className="px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span>Edit</span>
                        </button>
                      )
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Modal Content */}
          <div className="flex-1 overflow-y-auto p-4 pb-32">
            {previewMode === 'preview' && previewData ? (
              /* Mobile Preview Mode */
              <div className="space-y-4 pb-8">
                {/* Subject Preview */}
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-200">
                  <div className="flex items-center mb-2">
                    <div className="w-6 h-6 bg-emerald-500 rounded-lg flex items-center justify-center mr-2">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-gray-900">Subject</h3>
                  </div>
                  <div className="bg-white rounded-lg p-3 shadow-sm border border-emerald-100">
                    <p className="text-gray-900 font-medium">{previewData.subject || 'No subject set'}</p>
                  </div>
                </div>

                {/* Content Preview */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                  <div className="flex items-center mb-2">
                    <div className="w-6 h-6 bg-purple-500 rounded-lg flex items-center justify-center mr-2">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-gray-900">Email Preview</h3>
                  </div>
                  <div className="bg-white rounded-lg shadow-sm border border-purple-100 overflow-hidden">
                    {/* Mobile Email Preview */}
                    <div className="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-600">Email Preview</span>
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                        <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      </div>
                    </div>
                    <div className="p-4 min-h-[300px] max-h-[60vh] overflow-y-auto">
                      <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: previewData.htmlContent || '<p class="text-gray-500 italic">No content set</p>' }} />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Mobile Edit Mode */
              <div className="space-y-4 pb-8">
                {/* Subject Field */}
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-200">
                  <div className="flex items-center mb-2">
                    <div className="w-6 h-6 bg-emerald-500 rounded-lg flex items-center justify-center mr-2">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-gray-900">Email Subject</h3>
                  </div>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                    className="w-full px-3 py-3 bg-white border-2 border-emerald-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all duration-200 font-medium"
                    placeholder="Enter email subject..."
                  />
                </div>

                {/* HTML Content Field */}
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center mb-2">
                    <div className="w-6 h-6 bg-blue-500 rounded-lg flex items-center justify-center mr-2">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-gray-900">HTML Content</h3>
                  </div>
                  <div className="bg-white rounded-lg shadow-sm border border-blue-100 overflow-hidden">
                    <textarea
                      value={formData.htmlContent}
                      onChange={(e) => setFormData(prev => ({ ...prev, htmlContent: e.target.value }))}
                      className="w-full px-3 py-3 border-0 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100 resize-none font-mono text-sm leading-relaxed min-h-[50vh]"
                      placeholder="Enter email template content..."
                      rows={20}
                    />
                    <div className="bg-gray-50 px-3 py-2 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">HTML Editor</span>
                        <div className="bg-blue-100 text-blue-600 px-2 py-1 rounded text-xs font-medium">
                          HTML
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default DashboardEmailTemplates;