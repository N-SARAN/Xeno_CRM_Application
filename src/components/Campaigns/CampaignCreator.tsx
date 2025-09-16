import React, { useState, useEffect } from 'react';
import { ArrowLeft, Send, Sparkles, MessageSquare, Users } from 'lucide-react';
import { segmentApi, campaignApi, aiApi } from '../../services/api';
import { Segment } from '../../types';
import toast from 'react-hot-toast';

interface CampaignCreatorProps {
  onBack: () => void;
  onCampaignCreated: () => void;
  preselectedSegmentId?: string;
}

export const CampaignCreator: React.FC<CampaignCreatorProps> = ({ 
  onBack, 
  onCampaignCreated,
  preselectedSegmentId 
}) => {
  const [segments, setSegments] = useState<Segment[]>([]);
  const [selectedSegmentId, setSelectedSegmentId] = useState(preselectedSegmentId || '');
  const [message, setMessage] = useState('');
  const [objective, setObjective] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadSegments();
  }, []);

  const loadSegments = async () => {
    setLoading(true);
    try {
      const response = await segmentApi.getAll();
      if (response.success && response.data) {
        setSegments(response.data);
      }
    } catch (error) {
      toast.error('Failed to load segments');
    } finally {
      setLoading(false);
    }
  };

  const generateMessageSuggestions = async () => {
    if (!objective.trim()) {
      toast.error('Please enter a campaign objective');
      return;
    }

    const selectedSegment = segments.find(s => s.id === selectedSegmentId);
    if (!selectedSegment) {
      toast.error('Please select a segment');
      return;
    }

    setGenerating(true);
    try {
      const response = await aiApi.generateMessageSuggestions(
        objective,
        selectedSegment.name
      );
      if (response.success && response.data) {
        setSuggestions(response.data);
        toast.success('Message suggestions generated!');
      }
    } catch (error) {
      toast.error('Failed to generate suggestions');
    } finally {
      setGenerating(false);
    }
  };

  const handleSendCampaign = async () => {
    if (!selectedSegmentId) {
      toast.error('Please select a segment');
      return;
    }

    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setSending(true);
    try {
      const response = await campaignApi.create({
        segmentId: selectedSegmentId,
        message,
      });
      
      if (response.success) {
        toast.success('Campaign launched successfully!');
        onCampaignCreated();
      }
    } catch (error) {
      toast.error('Failed to launch campaign');
    } finally {
      setSending(false);
    }
  };

  const selectedSegment = segments.find(s => s.id === selectedSegmentId);

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Campaigns</span>
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create New Campaign</h1>
        <p className="text-gray-600 mt-1">Send personalized messages to your target audience</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Segment Selection */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Target Audience</h2>
            {segments.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No segments available</p>
                <button
                  onClick={() => window.location.hash = 'segments'}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Create a segment first
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {segments.map((segment) => (
                  <button
                    key={segment.id}
                    onClick={() => setSelectedSegmentId(segment.id)}
                    className={`text-left p-4 rounded-lg border transition-all ${
                      selectedSegmentId === segment.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <h3 className="font-medium text-gray-900">{segment.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {segment.description || 'No description'}
                    </p>
                    <p className="text-sm text-blue-600 font-medium mt-2">
                      {segment.audienceSize} customers
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* AI Message Generator */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              <span>AI Message Generator</span>
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Campaign Objective
                </label>
                <input
                  type="text"
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="e.g., bring back inactive users, promote new products"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={generateMessageSuggestions}
                disabled={!objective.trim() || !selectedSegmentId || generating}
                className="flex items-center space-x-2 px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>{generating ? 'Generating...' : 'Generate Messages'}</span>
              </button>
            </div>

            {suggestions.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">AI Suggestions:</h3>
                <div className="space-y-2">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => setMessage(suggestion)}
                      className="w-full text-left p-3 bg-yellow-50 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors"
                    >
                      <p className="text-sm text-gray-800">{suggestion}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Message Composer */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <MessageSquare className="w-5 h-5" />
              <span>Campaign Message</span>
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message Content
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Hi {{name}}, here's a personalized message for you..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use {'{{name}}'} to personalize with customer names
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Campaign Preview */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Preview</h3>
            
            {selectedSegment ? (
              <div className="space-y-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900">Target Audience</h4>
                  <p className="text-blue-700 text-sm mt-1">{selectedSegment.name}</p>
                  <p className="text-blue-600 text-sm">
                    {selectedSegment.audienceSize} customers
                  </p>
                </div>
                
                {message && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900">Message Preview</h4>
                    <p className="text-gray-700 text-sm mt-1">
                      {message.replace('{{name}}', 'John Doe')}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Select a segment to preview campaign</p>
              </div>
            )}
          </div>

          {/* Launch Campaign */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <button
              onClick={handleSendCampaign}
              disabled={!selectedSegmentId || !message.trim() || sending}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Launching...' : 'Launch Campaign'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};