
import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Edit, Trash2, Lock, Calendar, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';

const attendanceTypes = {
  '1': '出勤',
  '2': '在宅勤務',
  '3': '欠勤',
  '5': '法定外休日出勤',
  '6': '法定休日出勤',
  '7': '有給休暇',
  '8': '半日有給',
  '9': '振替休日',
};

const ReportList = ({ employeeId, onEdit, isEmployee }) => {
  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [searchDate, setSearchDate] = useState('');
  const [searchProject, setSearchProject] = useState('');
  const { toast } = useToast();

  const loadData = () => {
    const allReports = JSON.parse(localStorage.getItem('reports') || '[]');
    const storedProjects = JSON.parse(localStorage.getItem('projects') || '[]');
    const filtered = allReports.filter(r => r.employeeId === employeeId);
    setReports(filtered.sort((a, b) => new Date(b.date) - new Date(a.date)));
    setProjects(storedProjects);
  };
  
  useEffect(() => {
    loadData();
    // Add event listener to reload data when localStorage changes
    window.addEventListener('storage', loadData);
    return () => {
      window.removeEventListener('storage', loadData);
    };
  }, [employeeId]);
  
  const handleDelete = (reportId) => {
    const report = reports.find(r => r.id === reportId);
    if (report?.isClosed) {
      toast({
        title: "削除不可",
        description: "承認済みの日報は削除できません",
        variant: "destructive",
      });
      return;
    }

    const allReports = JSON.parse(localStorage.getItem('reports') || '[]');
    const updated = allReports.filter(r => r.id !== reportId);
    localStorage.setItem('reports', JSON.stringify(updated));
    loadData();
    toast({
      title: "削除完了",
      description: "日報を削除しました",
    });
  };

  const filteredReports = useMemo(() => reports.filter(report => {
    if (searchDate && report.date !== searchDate) return false;
    if (searchProject && report.projectId !== searchProject) return false;
    return true;
  }), [reports, searchDate, searchProject]);


  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || '不明';
  };
  
  const getAttendanceTypeLabel = (type) => attendanceTypes[type] || '不明';


  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">日付で検索</label>
            <Input
              type="date"
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              placeholder="日付を選択"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">プロジェクトで検索</label>
            <select
              value={searchProject}
              onChange={(e) => setSearchProject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">すべて</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filteredReports.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center border border-gray-200">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">日報がありません</p>
          </div>
        ) : (
          filteredReports.map((report, index) => (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2 flex-wrap">
                    <h3 className="text-lg font-semibold text-gray-800">{report.date}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      report.attendanceType === '1' || report.attendanceType === '2' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {getAttendanceTypeLabel(report.attendanceType)}
                    </span>
                    {report.isClosed && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 flex items-center">
                        <Lock className="w-3 h-3 mr-1" />
                        承認済み
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    <Clock className="w-4 h-4 inline mr-1" />
                    {report.startTime} - {report.endTime} (休憩: {report.breakTime}分)
                  </p>
                  <p className="text-sm text-gray-600 mb-2">
                    プロジェクト: <span className="font-medium">{getProjectName(report.projectId)}</span> / 役割: {report.role}
                  </p>
                </div>
                {isEmployee && !report.isClosed && (
                  <div className="flex space-x-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(report)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(report.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReportList;
