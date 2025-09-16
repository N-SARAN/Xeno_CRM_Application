import React, { useState } from 'react';
import { ArrowLeft, Sparkles, Users, Save } from 'lucide-react';
import { RuleBuilder } from './RuleBuilder';
import { RuleGroup } from '../../types';
import { segmentApi, aiApi } from '../../services/api';
import toast from 'react-hot-toast';

interface SegmentCreatorProps {
  onBack: () => void;
  onSegmentCreated: () => void;
}

export const SegmentCreator: React.FC<SegmentCreatorProps> = ({ onBack, onSegmentCreated }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState<RuleGroup>({
    id: 'root',
    operator: 'AND',
    type: 'group',
    children: [],
  });
  const [aiQuery, setAiQuery] = useState('');
  const [audienceSize, setAudienceSize] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const handleAiParse = async () => {
    if (!aiQuery.trim()) return;
    
    setAiLoading(true);
    try {
      const response = await aiApi.parseNaturalLanguage(aiQuery);
      if (response.success && response.data) {
        setRules(response.data);
        toast.success('Rules generated successfully!');
        setAiQuery('');
      }
    } catch (error) {
      toast.error('Failed to parse natural language query');
    } finally {
      setAiLoading(false);
    }
  };

  const calculateAudienceSize = async () => {
    if (rules.children.length === 0) return;
    
    setLoading(true);
    try {
      const response = await segmentApi.calculateAudienceSize(rules);
      if (response.success && typeof response.data === 'number') {
        setAudienceSize(response.data);
      }
    } catch (error) {
      toast.error('Failed to calculate audience size');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Please enter a segment name');
      return;
    }
    
    if (rules.children.length === 0) {
      toast.error('Please add at least one rule');
      return;
    }

    setSaving(true);
    try {
      const response = await segmentApi.create({
        name,
        description,
        rules,
        audienceSize: audienceSize || 0,
      });
      
      if (response.success) {
        toast.success('Segment created successfully!');
        onSegmentCreated();
      }
    } catch (error) {
      toast.error('Failed to create segment');
    } finally {
      setSaving(false);
    }
  };

  React.useEffect(() => {
    if (rules.children.length > 0) {
      calculateAudienceSize();
    }
  }, [rules]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Segments</span>
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create New Segment</h1>
        <p className="text-gray-600 mt-1">Define your target audience with flexible rules</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Segment Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Segment Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., High Value Customers"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your target audience..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* AI Query Builder */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              <span>AI Rule Generator</span>
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Describe your audience in natural language
                </label>
                <textarea
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  placeholder="e.g., People who haven't shopped in 6 months and spent over ₹5,000"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={handleAiParse}
                disabled={!aiQuery.trim() || aiLoading}
                className="flex items-center space-x-2 px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>{aiLoading ? 'Generating...' : 'Generate Rules'}</span>
              </button>
            </div>
          </div>

          {/* Rule Builder */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <RuleBuilder rules={rules} onChange={setRules} />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Audience Preview */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Audience Preview</span>
            </h3>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">Calculating...</p>
              </div>
            ) : audienceSize !== null ? (
              <div className="text-center py-8">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {audienceSize.toLocaleString()}
                </div>
                <p className="text-sm text-gray-500">customers match your criteria</p>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Add rules to preview audience size</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <button
              onClick={handleSave}
              disabled={!name.trim() || rules.children.length === 0 || saving}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Segment'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};