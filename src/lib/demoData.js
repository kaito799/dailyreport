
export const initializeDemoData = () => {
  if (!localStorage.getItem('users')) {
    const demoUsers = [
      {
        employeeId: 'EMP001',
        password: 'password',
        name: '山田太郎',
        role: 'employee',
      },
      {
        employeeId: 'EMP002',
        password: 'password',
        name: '佐藤花子',
        role: 'employee',
      },
      {
        employeeId: 'ADMIN001',
        password: 'admin123',
        name: '管理者',
        role: 'admin',
      },
    ];
    localStorage.setItem('users', JSON.stringify(demoUsers));
  }

  if (!localStorage.getItem('projects')) {
    const demoProjects = [
      {
        id: '1',
        name: 'Webシステム開発',
        unitPrice: '500000',
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        isClosed: false,
      },
      {
        id: '2',
        name: 'モバイルアプリ開発',
        unitPrice: '600000',
        startDate: '2025-02-01',
        endDate: '2025-11-30',
        isClosed: false,
      },
    ];
    localStorage.setItem('projects', JSON.stringify(demoProjects));
  }

  if (!localStorage.getItem('reports')) {
    const today = new Date().toISOString().split('T')[0];
    const demoReports = [
      {
        id: '1',
        employeeId: 'EMP001',
        date: today,
        startTime: '09:00',
        endTime: '18:00',
        breakTime: '60',
        attendanceType: '出勤',
        projectId: '1',
        role: '開発',
        workContent: 'ログイン機能の実装を行いました。認証処理とセッション管理を完了。',
        isClosed: false,
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem('reports', JSON.stringify(demoReports));
  }
};
