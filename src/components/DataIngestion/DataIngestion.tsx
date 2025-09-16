import React, { useState } from 'react';
import { Upload, FileText, Download, CheckCircle, AlertCircle, Database } from 'lucide-react';
import { customerApi, orderApi } from '../../services/api';
import toast from 'react-hot-toast';

export const DataIngestion: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'api' | 'upload'>('api');
  const [customerData, setCustomerData] = useState('');
  const [orderData, setOrderData] = useState('');
  const [loading, setLoading] = useState(false);

  const sampleCustomerData = `{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "totalSpend": 15000,
  "visits": 12,
  "lastVisit": "2024-01-15T10:30:00Z"
}`;

  const sampleOrderData = `{
  "customerId": "customer_123",
  "amount": 2500,
  "status": "completed"
}`;

  const handleSubmitCustomer = async () => {
    if (!customerData.trim()) {
      toast.error('Please enter customer data');
      return;
    }

    setLoading(true);
    try {
      const data = JSON.parse(customerData);
      const response = await customerApi.create({
        name: data.name,
        email: data.email,
        totalSpend: data.totalSpend || 0,
        visits: data.visits || 0,
        lastVisit: data.lastVisit ? new Date(data.lastVisit) : new Date(),
      });

      if (response.success) {
        toast.success('Customer data ingested successfully!');
        setCustomerData('');
      } else {
        toast.error(response.error || 'Failed to ingest customer data');
      }
    } catch (error) {
      toast.error('Invalid JSON format');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitOrder = async () => {
    if (!orderData.trim()) {
      toast.error('Please enter order data');
      return;
    }

    setLoading(true);
    try {
      const data = JSON.parse(orderData);
      const response = await orderApi.create({
        customerId: data.customerId,
        amount: data.amount,
        status: data.status || 'completed',
      });

      if (response.success) {
        toast.success('Order data ingested successfully!');
        setOrderData('');
      } else {
        toast.error(response.error || 'Failed to ingest order data');
      }
    } catch (error) {
      toast.error('Invalid JSON format');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Data Ingestion</h1>
        <p className="text-gray-600 mt-1">Import customer and order data into your CRM</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('api')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'api'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>API Testing</span>
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'upload'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Bulk Upload</span>
        </button>
      </div>

      {activeTab === 'api' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer Data Ingestion */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-blue-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Customer Data API</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sample Customer JSON
                </label>
                <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-800 font-mono">
                  <pre>{sampleCustomerData}</pre>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter Customer Data
                </label>
                <textarea
                  value={customerData}
                  onChange={(e) => setCustomerData(e.target.value)}
                  placeholder="Paste your customer JSON data here..."
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                />
              </div>

              <button
                onClick={handleSubmitCustomer}
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{loading ? 'Processing...' : 'Ingest Customer Data'}</span>
              </button>
            </div>
          </div>

          {/* Order Data Ingestion */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-green-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Order Data API</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sample Order JSON
                </label>
                <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-800 font-mono">
                  <pre>{sampleOrderData}</pre>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter Order Data
                </label>
                <textarea
                  value={orderData}
                  onChange={(e) => setOrderData(e.target.value)}
                  placeholder="Paste your order JSON data here..."
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                />
              </div>

              <button
                onClick={handleSubmitOrder}
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{loading ? 'Processing...' : 'Ingest Order Data'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Bulk Data Upload</h3>
            <p className="text-gray-600 mb-6">
              Upload CSV files to import multiple customers or orders at once
            </p>
            
            <div className="max-w-sm mx-auto space-y-4">
              <button className="w-full flex items-center justify-center space-x-2 px-6 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors">
                <Upload className="w-5 h-5" />
                <span>Upload Customer CSV</span>
              </button>
              
              <button className="w-full flex items-center justify-center space-x-2 px-6 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors">
                <Upload className="w-5 h-5" />
                <span>Upload Order CSV</span>
              </button>
              
              <div className="pt-4 border-t">
                <button className="flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-800 mx-auto">
                  <Download className="w-4 h-4" />
                  <span>Download Sample CSV Templates</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* API Documentation */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">API Documentation</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Customer Endpoint</h3>
              <div className="bg-gray-50 rounded-lg p-3">
                <code className="text-sm text-gray-800">POST /api/customers</code>
              </div>
              <div className="mt-2 text-sm text-gray-600">
                <p><strong>Required fields:</strong> name, email</p>
                <p><strong>Optional fields:</strong> totalSpend, visits, lastVisit</p>
              </div>
            </div>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-800">Supports batch processing</span>
              </div>
              <p className="text-xs text-green-700 mt-1">
                Data is validated and processed asynchronously
              </p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Order Endpoint</h3>
              <div className="bg-gray-50 rounded-lg p-3">
                <code className="text-sm text-gray-800">POST /api/orders</code>
              </div>
              <div className="mt-2 text-sm text-gray-600">
                <p><strong>Required fields:</strong> customerId, amount</p>
                <p><strong>Optional fields:</strong> status</p>
              </div>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Auto-updates customer metrics</span>
              </div>
              <p className="text-xs text-blue-700 mt-1">
                Total spend and visit count are automatically calculated
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};