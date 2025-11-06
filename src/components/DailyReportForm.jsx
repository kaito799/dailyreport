
import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Save, X, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';

const DailyReportForm = ({ employeeId, editingReport, onClose }) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    breakTime: '',
    attendanceType: '1',
    projectId: '',
    role: '',
  });

  const [projects, setProjects] = useState([]);

  const workDuration = useMemo(() => {
    const { startTime, endTime, breakTime } = formData;
    if (startTime && endTime) {
      const start = new Date(`1970-01-01T${startTime}`);
      const end = new Date(`1970-01-01T${endTime}`);
      const diffMs = end - start;
      if (diffMs > 0) {
        const diffMinutes = diffMs / (1000 * 60);
        const breakMinutes = parseInt(breakTime, 10) || 0;
        const workMinutes = diffMinutes - breakMinutes;
        
        if (workMinutes >= 0) {
          const hours = Math.floor(workMinutes / 60);
          const mins = workMinutes % 60;
          return `${hours}時間 ${mins}分`;
        }
      }
    }
    return '0時間 0分';
  }, [formData.startTime, formData.endTime, formData.breakTime]);

  useEffect(() => {
    const storedProjects = JSON.parse(localStorage.getItem('projects') || '[]');
    setProjects(storedProjects.filter(p => !p.isClosed));
  }, []);

  useEffect(() => {
    if (editingReport) {
      setFormData({
        date: editingReport.date,
        startTime: editingReport.startTime,
        endTime: editingReport.endTime,
        breakTime: editingReport.breakTime,
        attendanceType: editingReport.attendanceType,
        projectId: editingReport.projectId,
        role: editingReport.role,
      });
    } else {
      const today = new Date().toISOString().split('T')[0];
      setFormData(prev => ({ ...prev, date: today, attendanceType: '1', projectId: '', role: '', startTime: '', endTime: '', breakTime: '' }));
    }
  }, [editingReport]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    
    if (editingReport) {
      const index = reports.findIndex(r => r.id === editingReport.id);
      if (index !== -1) {
        reports[index] = { ...reports[index], ...formData };
      }
      toast({
        title: "更新完了",
        description: "日報を更新しました",
      });
    } else {
      const newReport = {
        ...formData,
        workContent: '', // Keep the field for data consistency, but empty
        id: Date.now().toString(),
        employeeId,
        isClosed: false,
        createdAt: new Date().toISOString(),
      };
      reports.push(newReport);
      toast({
        title: "提出完了",
        description: "日報を提出しました",
      });
    }

    localStorage.setItem('reports', JSON.stringify(reports));
    
    setFormData({
      date: new Date().toISOString().split('T')[0],
      startTime: '',
      endTime: '',
      breakTime: '',
      attendanceType: '1',
      projectId: '',
      role: '',
    });

    if (onClose) onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-xl shadow-lg p-6 border border-gray-200"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {editingReport ? '日報編集' : '日報作成'}
        </h2>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="date">日付 *</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="attendanceType">勤怠区分 *</Label>
            <Select
              value={formData.attendanceType}
              onValueChange={(value) => setFormData({ ...formData, attendanceType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1: 出勤</SelectItem>
                <SelectItem value="2">2: 在宅勤務</SelectItem>
                <SelectItem value="3">3: 欠勤</SelectItem>
                <SelectItem value="5">5: 法定外休日出勤</SelectItem>
                <SelectItem value="6">6: 法定休日出勤</SelectItem>
                <SelectItem value="7">7: 有給休暇</SelectItem>
                <SelectItem value="8">8: 半日有給</SelectItem>
                <SelectItem value="9">9: 振替休日</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="startTime">出勤時間 *</Label>
            <Input
              id="startTime"
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="endTime">退勤時間 *</Label>
            <Input
              id="endTime"
              type="time"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="breakTime">休憩時間（分） *</Label>
            <Input
              id="breakTime"
              type="number"
              value={formData.breakTime}
              onChange={(e) => setFormData({ ...formData, breakTime: e.target.value })}
              placeholder="60"
              required
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-center space-x-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <div className="text-center">
                  <p className="text-sm font-medium text-blue-700">勤務時間</p>
                  <p className="text-lg font-bold text-blue-800">{workDuration}</p>
              </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="projectId">プロジェクト *</Label>
            <Select
              value={formData.projectId}
              onValueChange={(value) => setFormData({ ...formData, projectId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="プロジェクトを選択" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="role">役割 *</Label>
            <Select
              value={formData.role}
              onValueChange={(value) => setFormData({ ...formData, role: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="役割を選択" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="プロジェクトマネージャー">プロジェクトマネージャー</SelectItem>
                <SelectItem value="プログラマー">プログラマー</SelectItem>
                <SelectItem value="デザイナー">デザイナー</SelectItem>
                <SelectItem value="テスター">テスター</SelectItem>
                <SelectItem value="その他">その他</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-8">
          {onClose && (
            <Button type="button" variant="outline" onClick={onClose}>
              キャンセル
            </Button>
          )}
          <Button type="submit" className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
            <Save className="w-4 h-4 mr-2" />
            {editingReport ? '更新' : '提出'}
          </Button>
        </div>
      </form>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-600">
        <p className="font-semibold">※区分欄番号</p>
        <p>出勤 1　在宅勤務 2　欠勤 3　法定外休日出勤 5　法定休日出勤 6　有給休暇 7　半日有給 8　振替休日 9</p>
      </div>
    </motion.div>
  );
};

export default DailyReportForm;
