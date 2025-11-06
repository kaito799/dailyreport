
import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, Calendar, Clock, Lock, Unlock, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Checkbox } from '@/components/ui/checkbox';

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

const AdminReportList = () => {
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [searchMonth, setSearchMonth] = useState('');
  const [searchEmployee, setSearchEmployee] = useState('');
  const [searchProject, setSearchProject] = useState('');
  const [filterClosed, setFilterClosed] = useState('all');
  const [selectedReports, setSelectedReports] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const allReports = JSON.parse(localStorage.getItem('reports') || '[]');
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const allProjects = JSON.parse(localStorage.getItem('projects') || '[]');
    
    setReports(allReports.sort((a, b) => new Date(b.date) - new Date(a.date)));
    setUsers(allUsers.filter(u => u.role === 'employee'));
    setProjects(allProjects);
    setSelectedReports([]); // Clear selection on data reload
  };

  const handleToggleClose = (reportId) => {
    const allReports = JSON.parse(localStorage.getItem('reports') || '[]');
    const index = allReports.findIndex(r => r.id === reportId);
    
    if (index !== -1) {
      allReports[index].isClosed = !allReports[index].isClosed;
      localStorage.setItem('reports', JSON.stringify(allReports));
      loadData();
      
      toast({
        title: allReports[index].isClosed ? "承認完了" : "承認解除",
        description: allReports[index].isClosed ? "日報を承認しました" : "承認を解除しました",
      });
    }
  };

  const handleBulkClose = () => {
    if (selectedReports.length === 0) {
      toast({
        title: '日報が選択されていません',
        description: '承認する日報を選択してください。',
        variant: 'destructive',
      });
      return;
    }

    const allReports = JSON.parse(localStorage.getItem('reports') || '[]');
    let updatedCount = 0;
    selectedReports.forEach(reportId => {
      const index = allReports.findIndex(r => r.id === reportId);
      if (index !== -1 && !allReports[index].isClosed) {
        allReports[index].isClosed = true;
        updatedCount++;
      }
    });

    localStorage.setItem('reports', JSON.stringify(allReports));
    loadData();

    toast({
      title: '一括承認完了',
      description: `${updatedCount}件の日報を承認しました。`,
    });
  };

  const filteredReports = useMemo(() => reports.filter(report => {
    if (searchMonth && !report.date.startsWith(searchMonth)) return false;
    if (searchEmployee && report.employeeId !== searchEmployee) return false;
    if (searchProject && report.projectId !== searchProject) return false;
    if (filterClosed === 'closed' && !report.isClosed) return false;
    if (filterClosed === 'open' && report.isClosed) return false;
    return true;
  }), [reports, searchMonth, searchEmployee, searchProject, filterClosed]);

  const availableMonths = useMemo(() => {
    const monthSet = new Set(reports.map(r => r.date.substring(0, 7)));
    return Array.from(monthSet).sort().reverse();
  }, [reports]);

  const handleSelectReport = (reportId, isSelected) => {
    if (isSelected) {
      setSelectedReports(prev => [...prev, reportId]);
    } else {
      setSelectedReports(prev => prev.filter(id => id !== reportId));
    }
  };
  
  const handleSelectAll = (isChecked) => {
    if (isChecked) {
      const unapprovedFilteredIds = filteredReports
        .filter(r => !r.isClosed)
        .map(r => r.id);
      setSelectedReports(unapprovedFilteredIds);
    } else {
      setSelectedReports([]);
    }
  };

  const getEmployeeName = (employeeId) => {
    const user = users.find(u => u.employeeId === employeeId);
    return user?.name || '不明';
  };

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || '不明';
  };
  
  const getAttendanceTypeLabel = (type) => attendanceTypes[type] || '不明';

  const isAllFilteredSelected = useMemo(() => {
    const unapprovedFilteredIds = filteredReports.filter(r => !r.isClosed).map(r => r.id);
    if(unapprovedFilteredIds.length === 0) return false;
    return unapprovedFilteredIds.every(id => selectedReports.includes(id));
  }, [filteredReports, selectedReports]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">月で検索</label>
            <select
              value={searchMonth}
              onChange={(e) => setSearchMonth(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">すべての月</option>
              {availableMonths.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">社員</label>
            <select
              value={searchEmployee}
              onChange={(e) => setSearchEmployee(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">すべて</option>
              {users.map(user => (
                <option key={user.employeeId} value={user.employeeId}>{user.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">プロジェクト</label>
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">承認状態</label>
            <select
              value={filterClosed}
              onChange={(e) => setFilterClosed(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">すべて</option>
              <option value="open">未承認</option>
              <option value="closed">承認済み</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200 flex justify-between items-center">
        <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="select-all" 
                onCheckedChange={handleSelectAll}
                checked={isAllFilteredSelected}
                disabled={filteredReports.filter(r => !r.isClosed).length === 0}
              />
              <label htmlFor="select-all" className="text-sm font-medium text-gray-700">表示中の未承認を全て選択</label>
            </div>
            <Button 
              size="sm"
              onClick={handleBulkClose}
              disabled={selectedReports.length === 0}
              className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-500"
            >
              <CheckCheck className="w-4 h-4 mr-2" />
              選択した {selectedReports.length} 件を承認
            </Button>
        </div>
        <p className="text-sm text-gray-600">
          全 {filteredReports.length} 件の日報
        </p>
      </div>

      <div className="space-y-3">
        {filteredReports.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center border border-gray-200">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">該当する日報がありません</p>
          </div>
        ) : (
          filteredReports.map((report, index) => (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="bg-white rounded-xl shadow-sm p-4 pr-6 border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-start space-x-4 flex-1">
                  {!report.isClosed && (
                    <div className="pt-1">
                      <Checkbox 
                        id={`select-${report.id}`}
                        checked={selectedReports.includes(report.id)}
                        onCheckedChange={(checked) => handleSelectReport(report.id, checked)}
                      />
                    </div>
                  )}
                  <div className={`flex-1 ${report.isClosed ? 'pl-8' : ''}`}>
                    <div className="flex items-center space-x-3 mb-2 flex-wrap">
                      <h3 className="text-lg font-semibold text-gray-800">{report.date}</h3>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        {getEmployeeName(report.employeeId)}
                      </span>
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
                    <p className="text-sm text-gray-600">
                      プロジェクト: <span className="font-medium">{getProjectName(report.projectId)}</span> / 役割: {report.role}
                    </p>
                  </div>
                </div>
                <div className="ml-4">
                  <Button
                    variant={report.isClosed ? "outline" : "default"}
                    size="sm"
                    onClick={() => handleToggleClose(report.id)}
                    className={report.isClosed ? "" : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"}
                  >
                    {report.isClosed ? (
                      <>
                        <Unlock className="w-4 h-4 mr-2" />
                        承認解除
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        承認
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminReportList;
