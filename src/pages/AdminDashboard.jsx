
import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { LogOut, FileText, FolderKanban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminReportList from '@/components/AdminReportList';
import ProjectManagement from '@/components/ProjectManagement';

const AdminDashboard = () => {
  const { user, logout } = useAuth();

  return (
    <>
      <Helmet>
        <title>管理者ダッシュボード - 日報管理システム</title>
        <meta name="description" content="全社員の日報管理とプロジェクト管理" />
      </Helmet>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50">
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-gray-700 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">管理者ダッシュボード</h1>
                  <p className="text-sm text-gray-600">管理者: {user?.name}</p>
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
            <Tabs defaultValue="reports" className="space-y-6">
              <TabsList className="bg-white">
                <TabsTrigger value="reports" className="flex items-center space-x-2">
                  <FileText className="w-4 h-4" />
                  <span>日報管理</span>
                </TabsTrigger>
                <TabsTrigger value="projects" className="flex items-center space-x-2">
                  <FolderKanban className="w-4 h-4" />
                  <span>プロジェクト管理</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="reports">
                <AdminReportList />
              </TabsContent>

              <TabsContent value="projects">
                <ProjectManagement />
              </TabsContent>
            </Tabs>
          </motion.div>
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;
