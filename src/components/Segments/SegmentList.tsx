import React, { useEffect, useState } from 'react';
import { Plus, Target, Users, Calendar, Edit } from 'lucide-react';
import { segmentApi } from '../../services/api';
import { Segment } from '../../types';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { SegmentCreator } from './SegmentCreator';

export const SegmentList: React.FC = () => {
  const [segments, setSegments] = useState<Segment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreator, setShowCreator] = useState(false);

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

  const handleSegmentCreated = () => {
    setShowCreator(false);
    loadSegments();
  };

  if (showCreator) {
    return (
      <SegmentCreator
        onBack={() => setShowCreator(false)}
        onSegmentCreated={handleSegmentCreated}
      />
    );
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audience Segments</h1>
          <p className="text-gray-600 mt-1">Create and manage customer segments for targeted campaigns</p>
        </div>
        <button
          onClick={() => setShowCreator(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Segment</span>
        </button>
      </div>

      {segments.length === 0 ? (
        <div className="text-center py-12">
          <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No segments created yet</h3>
          <p className="text-gray-600 mb-6">
            Create your first audience segment to start targeting specific customer groups
          </p>
          <button
            onClick={() => setShowCreator(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Create Your First Segment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {segments.map((segment) => (
            <div key={segment.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{segment.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {segment.description || 'No description'}
                    </p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-gray-600 p-1">
                  <Edit className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600">Audience Size</span>
                    </div>
                    <span className="text-lg font-bold text-blue-600">
                      {segment.audienceSize.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1 text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span>Created {format(new Date(segment.createdAt), 'MMM dd, yyyy')}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500 mb-2">Rules Preview:</div>
                  <div className="text-xs text-gray-700 bg-gray-50 rounded px-2 py-1">
                    {segment.rules.children.length} condition(s) with {segment.rules.operator} logic
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};