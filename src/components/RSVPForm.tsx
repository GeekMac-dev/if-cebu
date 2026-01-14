import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { User, Mail, Phone, MapPin, CreditCard, Upload, CheckCircle, AlertCircle, Loader2, Copy } from 'lucide-react';

interface FormData {
  fullName: string;
  email: string;
  contactNumber: string;
  address: string;
  paymentMethod: string;
  receiptFile: File | null;
  notes: string;
}

// Generate unique confirmation code
function generateConfirmationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'GALA-';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

const RSVPForm: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    contactNumber: '',
    address: '',
    paymentMethod: '',
    receiptFile: null,
    notes: ''
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [codeCopied, setCodeCopied] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = 'Contact number is required';
    } else if (!/^[\d\s\-+()]{10,}$/.test(formData.contactNumber)) {
      newErrors.contactNumber = 'Please enter a valid contact number';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.paymentMethod) {
      newErrors.paymentMethod = 'Please select a payment method';
    }

    if (!formData.receiptFile) {
      newErrors.receiptFile = 'Please upload proof of payment';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      const maxSize = 5 * 1024 * 1024;

      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({ ...prev, receiptFile: 'Please upload a JPG, PNG, or PDF file' }));
        return;
      }

      if (file.size > maxSize) {
        setErrors(prev => ({ ...prev, receiptFile: 'File size must be less than 5MB' }));
        return;
      }

      setFormData(prev => ({ ...prev, receiptFile: file }));
      setErrors(prev => ({ ...prev, receiptFile: undefined }));
    }
  };

  const sendConfirmationEmail = async (code: string) => {
    try {
      await supabase.functions.invoke('send-email', {
        body: {
          type: 'rsvp_confirmation',
          to: formData.email,
          guestName: formData.fullName,
          confirmationCode: code,
          paymentMethod: formData.paymentMethod
        }
      });
    } catch (error) {
      console.error('Failed to send confirmation email:', error);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(confirmationCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      let receiptUrl = '';
      let receiptFilename = '';

      // Upload receipt file
      if (formData.receiptFile) {
        const fileExt = formData.receiptFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('receipts')
          .upload(fileName, formData.receiptFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('receipts')
          .getPublicUrl(fileName);

        receiptUrl = urlData.publicUrl;
        receiptFilename = formData.receiptFile.name;
      }

      // Generate confirmation code
      const code = generateConfirmationCode();
      setConfirmationCode(code);

      // Insert RSVP record
      const { error: insertError } = await supabase.from('rsvps').insert({
        full_name: formData.fullName,
        email: formData.email,
        contact_number: formData.contactNumber,
        address: formData.address,
        payment_method: formData.paymentMethod,
        receipt_url: receiptUrl,
        receipt_filename: receiptFilename,
        notes: formData.notes,
        status: 'pending',
        confirmation_code: code
      });

      if (insertError) throw insertError;

      // Send confirmation email
      await sendConfirmationEmail(code);

      setSubmitStatus('success');
      setFormData({
        fullName: '',
        email: '',
        contactNumber: '',
        address: '',
        paymentMethod: '',
        receiptFile: null,
        notes: ''
      });

    } catch (error: any) {
      console.error('Submission error:', error);
      setSubmitStatus('error');
      setErrorMessage(error.message || 'Failed to submit RSVP. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitStatus === 'success') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">RSVP Submitted Successfully!</h2>
          <p className="text-gray-600 mb-6">
            Thank you for your registration. We have received your RSVP and payment proof. 
            A confirmation email has been sent to your email address.
          </p>
          
          {/* Confirmation Code Display */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-dashed border-indigo-300 rounded-xl p-6 mb-6">
            <p className="text-sm text-gray-500 mb-2">Your Confirmation Code</p>
            <div className="flex items-center justify-center space-x-3">
              <span className="text-3xl font-bold text-indigo-600 tracking-wider">{confirmationCode}</span>
              <button
                onClick={copyToClipboard}
                className="p-2 bg-indigo-100 hover:bg-indigo-200 rounded-lg transition-colors"
                title="Copy to clipboard"
              >
                <Copy className={`h-5 w-5 ${codeCopied ? 'text-green-600' : 'text-indigo-600'}`} />
              </button>
            </div>
            {codeCopied && (
              <p className="text-sm text-green-600 mt-2">Copied to clipboard!</p>
            )}
            <p className="text-xs text-gray-500 mt-3">
              Please save this code. You'll need it at the registration desk.
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-left">
            <p className="text-amber-800 text-sm">
              <strong>Note:</strong> Your payment is pending verification. You will receive another email once your payment has been confirmed.
            </p>
          </div>

          <button
            onClick={() => {
              setSubmitStatus('idle');
              setConfirmationCode('');
            }}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg"
          >
            Submit Another RSVP
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-8 py-6">
          <h2 className="text-2xl font-bold text-white">Event Registration</h2>
          <p className="text-white/80 mt-1">Please fill in your details to confirm your attendance</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {submitStatus === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-800 font-medium">Submission Failed</p>
                <p className="text-red-600 text-sm">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                  errors.fullName ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              />
            </div>
            {errors.fullName && <p className="mt-1 text-sm text-red-500">{errors.fullName}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="your.email@example.com"
                className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                  errors.email ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              />
            </div>
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
          </div>

          {/* Contact Number */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Contact Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="tel"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleInputChange}
                placeholder="+63 912 345 6789"
                className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                  errors.contactNumber ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              />
            </div>
            {errors.contactNumber && <p className="mt-1 text-sm text-red-500">{errors.contactNumber}</p>}
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Complete Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Street, Barangay, City, Province, ZIP Code"
                rows={3}
                className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none ${
                  errors.address ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              />
            </div>
            {errors.address && <p className="mt-1 text-sm text-red-500">{errors.address}</p>}
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Payment Method <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label
                className={`relative flex items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.paymentMethod === 'gcash'
                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="gcash"
                  checked={formData.paymentMethod === 'gcash'}
                  onChange={handleInputChange}
                  className="sr-only"
                />
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-white font-bold text-lg">G</span>
                  </div>
                  <span className="font-semibold text-gray-700">GCash</span>
                </div>
                {formData.paymentMethod === 'gcash' && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle className="h-5 w-5 text-blue-500" />
                  </div>
                )}
              </label>

              <label
                className={`relative flex items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.paymentMethod === 'bank_transfer'
                    ? 'border-green-500 bg-green-50 ring-2 ring-green-200'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="bank_transfer"
                  checked={formData.paymentMethod === 'bank_transfer'}
                  onChange={handleInputChange}
                  className="sr-only"
                />
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CreditCard className="h-6 w-6 text-white" />
                  </div>
                  <span className="font-semibold text-gray-700">Bank Transfer</span>
                </div>
                {formData.paymentMethod === 'bank_transfer' && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                )}
              </label>
            </div>
            {errors.paymentMethod && <p className="mt-1 text-sm text-red-500">{errors.paymentMethod}</p>}
          </div>

          {/* Receipt Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Proof of Payment <span className="text-red-500">*</span>
            </label>
            <div
              className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                errors.receiptFile
                  ? 'border-red-300 bg-red-50'
                  : formData.receiptFile
                  ? 'border-green-300 bg-green-50'
                  : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'
              }`}
            >
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {formData.receiptFile ? (
                <div className="flex items-center justify-center space-x-3">
                  <CheckCircle className="h-8 w-8 text-green-500" />
                  <div className="text-left">
                    <p className="font-medium text-gray-900">{formData.receiptFile.name}</p>
                    <p className="text-sm text-gray-500">
                      {(formData.receiptFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
                  <p className="font-medium text-gray-700">Click or drag to upload receipt</p>
                  <p className="text-sm text-gray-500 mt-1">JPG, PNG, or PDF (max 5MB)</p>
                </div>
              )}
            </div>
            {errors.receiptFile && <p className="mt-1 text-sm text-red-500">{errors.receiptFile}</p>}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Any dietary requirements, special requests, or questions..."
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-gray-300 transition-all resize-none"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white py-4 rounded-xl font-bold text-lg hover:from-indigo-700 hover:via-purple-700 hover:to-pink-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <CheckCircle className="h-5 w-5" />
                <span>Submit RSVP</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RSVPForm;
