'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Save, Eye, Settings, Upload, Image, Trash2, Copy, Edit3, ExternalLink, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Form, Question, QuestionType, FormSettings } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const [forms, setForms] = useState<Form[]>([]);
  const [storageInfo, setStorageInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Fetch forms on component mount
  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      const response = await fetch('/api/forms');
      const data = await response.json();
      if (data.success) {
        setForms(data.data || []);
        if (data.meta) {
          setStorageInfo(data.meta);
        }
      }
    } catch (error) {
      toast.error('Failed to fetch forms');
    }
  };

  const createNewForm = () => {
    router.push('/forms/create');
  };

  const duplicateForm = async (formId: string) => {
    try {
      const response = await fetch(`/api/forms/${formId}/duplicate`, { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        toast.success('Form duplicated!');
        await fetchForms();
      } else {
        toast.error('Failed to duplicate form');
      }
    } catch (error) {
      toast.error('Failed to duplicate form');
    }
  };

  const deleteForm = async (formId: string) => {
    if (!confirm('Are you sure you want to delete this form?')) return;
    
    try {
      const response = await fetch(`/api/forms/${formId}`, { method: 'DELETE' });
      const data = await response.json();
      if (data.success) {
        toast.success('Form deleted!');
        await fetchForms();
      } else {
        toast.error('Failed to delete form');
      }
    } catch (error) {
      toast.error('Failed to delete form');
    }
  };

  const shareForm = (formId: string) => {
    const url = `${window.location.origin}/forms/${formId}/fill`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success('Form URL copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy URL');
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Form Builder</h1>
            <div className="flex items-center gap-4">
              <p className="text-gray-600">Create, edit, and manage your forms</p>
              {storageInfo && (
                <Badge variant={storageInfo.mode === 'mongodb' ? 'default' : 'secondary'} className="ml-2">
                  {storageInfo.mode === 'mongodb' ? '🗄️ MongoDB' : '💾 In-Memory'} 
                  {storageInfo.isUsingInMemory && (
                    <span className="ml-1 text-xs">({storageInfo.formsCount} forms)</span>
                  )}
                </Badge>
              )}
            </div>
          </div>
          <Button onClick={createNewForm} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            New Form
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {forms.map((form) => (
            <Card key={form._id} className="hover:shadow-lg transition-shadow border-0 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
                      {form.title}
                    </CardTitle>
                    <p className="text-sm text-gray-500 line-clamp-2">
                      {form.description || 'No description'}
                    </p>
                  </div>
                  <Badge variant={form.settings.isPublic ? 'default' : 'secondary'}>
                    {form.settings.isPublic ? 'Public' : 'Private'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{form.questions.length} questions</span>
                  <span>{form.updatedAt ? new Date(form.updatedAt).toLocaleDateString() : 'Today'}</span>
                </div>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => router.push(`/forms/${form._id}/edit`)}
                      className="flex-1"
                    >
                      <Edit3 className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => window.open(`/forms/${form._id}/fill`, '_blank')}
                      title="Preview form"
                    >
                      <Eye className="w-3 h-3" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => shareForm(form._id!)}
                      title="Copy share link"
                    >
                      <Share2 className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => duplicateForm(form._id!)}
                      className="flex-1"
                    >
                      <Copy className="w-3 h-3 mr-1" />
                      Duplicate
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => deleteForm(form._id!)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {forms.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Edit3 className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No forms yet</h3>
            <p className="text-gray-500 mb-6">Create your first form to get started</p>
            <Button onClick={createNewForm} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Form
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
