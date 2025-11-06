
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { LogOut, Plus, FileText, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import DailyReportForm from '@/components/DailyReportForm';
import ReportList from '@/components/ReportList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  const [editingReport, setEditingReport] = useState(null);
  const [activeTab, setActiveTab] = useState('list');

  // This effect will run when editingReport state changes
  useEffect(() => {
    if (editingReport) {
      setActiveTab('new');
    }
  }, [editingReport]);


  const handleEdit = (report) => {
    setEditingReport(report);
    // The useEffect will handle switching the tab
  };

  const handleFormClose = () => {
    setEditingReport(null);
    setActiveTab('list'); // Switch back to the list after closing
  };
  
  const handleTabChange = (value) => {
    setActiveTab(value);
    // If user clicks away from the edit form, clear the editing state
    if (value !== 'new' && editingReport) {
        setEditingReport(null);
    }
  }

  return (
    <>
      <Helmet>
        <title>社員ダッシュボード - 日報管理システム</title>
        <meta name="description" content="日報の提出と管理" />
      </Helmet>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">日報管理システム</h1>
                  <p className="text-sm text-gray-600">社員: {user?.name}</p>
                </div>
              </div>
              <Button variant="outline" onClick={logout} className="flex items-center space-x-2">
                <LogOut className="w-4 h-4" />
                <span>ログアウト</span>
              </Button>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
              <div className="flex justify-between items-center">
                <TabsList className="bg-white">
                  <TabsTrigger value="list" className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>日報一覧</span>
                  </TabsTrigger>
                  <TabsTrigger value="new" className="flex items-center space-x-2">
                    <Plus className="w-4 h-4" />
                    <span>{editingReport ? '日報編集' : '新規作成'}</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="list" className="space-y-4">
                <ReportList 
                  employeeId={user?.employeeId} 
                  onEdit={handleEdit}
                  isEmployee={true}
                />
              </TabsContent>

              <TabsContent value="new">
                <DailyReportForm 
                  employeeId={user?.employeeId}
                  editingReport={editingReport}
                  onClose={handleFormClose}
                />
              </TabsContent>
            </Tabs>
          </motion.div>
        </main>
      </div>
    </>
  );
};

export default EmployeeDashboard;
