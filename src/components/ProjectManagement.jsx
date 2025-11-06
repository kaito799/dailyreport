
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Lock, Unlock, FolderKanban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const ProjectManagement = () => {
  const [projects, setProjects] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    unitPrice: '',
    startDate: '',
    endDate: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = () => {
    const storedProjects = JSON.parse(localStorage.getItem('projects') || '[]');
    setProjects(storedProjects.sort((a, b) => new Date(b.startDate) - new Date(a.startDate)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const allProjects = JSON.parse(localStorage.getItem('projects') || '[]');
    
    if (editingProject) {
      const index = allProjects.findIndex(p => p.id === editingProject.id);
      if (index !== -1) {
        allProjects[index] = { ...formData, id: editingProject.id, isClosed: editingProject.isClosed };
      }
      toast({
        title: "更新完了",
        description: "プロジェクトを更新しました",
      });
    } else {
      const newProject = {
        ...formData,
        id: Date.now().toString(),
        isClosed: false,
      };
      allProjects.push(newProject);
      toast({
        title: "登録完了",
        description: "プロジェクトを登録しました",
      });
    }

    localStorage.setItem('projects', JSON.stringify(allProjects));
    loadProjects();
    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      unitPrice: project.unitPrice,
      startDate: project.startDate,
      endDate: project.endDate,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (projectId) => {
    const allProjects = JSON.parse(localStorage.getItem('projects') || '[]');
    const updated = allProjects.filter(p => p.id !== projectId);
    localStorage.setItem('projects', JSON.stringify(updated));
    loadProjects();
    toast({
      title: "削除完了",
      description: "プロジェクトを削除しました",
    });
  };

  const handleToggleClose = (projectId) => {
    const allProjects = JSON.parse(localStorage.getItem('projects') || '[]');
    const index = allProjects.findIndex(p => p.id === projectId);
    
    if (index !== -1) {
      allProjects[index].isClosed = !allProjects[index].isClosed;
      localStorage.setItem('projects', JSON.stringify(allProjects));
      loadProjects();
      
      toast({
        title: allProjects[index].isClosed ? "クローズ完了" : "再開",
        description: allProjects[index].isClosed ? "プロジェクトをクローズしました" : "プロジェクトを再開しました",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      unitPrice: '',
      startDate: '',
      endDate: '',
    });
    setEditingProject(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">プロジェクト管理</h2>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
              <Plus className="w-4 h-4 mr-2" />
              新規プロジェクト
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{editingProject ? 'プロジェクト編集' : '新規プロジェクト登録'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">プロジェクト名 *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="例: Webシステム開発"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unitPrice">単価（円） *</Label>
                <Input
                  id="unitPrice"
                  type="number"
                  value={formData.unitPrice}
                  onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                  placeholder="例: 500000"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">開始日 *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">終了日 *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  キャンセル
                </Button>
                <Button type="submit">
                  {editingProject ? '更新' : '登録'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl shadow-sm p-8 text-center border border-gray-200">
            <FolderKanban className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">プロジェクトがありません</p>
          </div>
        ) : (
          projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex-1">{project.name}</h3>
                {project.isClosed && (
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 flex items-center">
                    <Lock className="w-3 h-3 mr-1" />
                    完了
                  </span>
                )}
              </div>
              
              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">単価:</span> ¥{parseInt(project.unitPrice).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">期間:</span> {project.startDate} 〜 {project.endDate}
                </p>
              </div>

              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(project)}
                  className="flex-1"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  編集
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleClose(project.id)}
                  className="flex-1"
                >
                  {project.isClosed ? (
                    <>
                      <Unlock className="w-4 h-4 mr-1" />
                      再開
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-1" />
                      完了
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(project.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProjectManagement;
