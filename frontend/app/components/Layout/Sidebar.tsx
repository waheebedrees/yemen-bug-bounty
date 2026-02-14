import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../../hooks/useAuth';
import {
  Home,
  FileText,
  DollarSign,
  Users,
  Settings,
  Shield,
  BarChart,
  Building,
  Flag,
  AlertTriangle,
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();

  const getMenuItems = () => {
    if (!user) return [];

    const commonItems = [
      { name: 'الرئيسية', href: '/dashboard', icon: Home },
    ];

    if (user.role === 'hacker') {
      return [
        ...commonItems,
        { name: 'التقارير', href: '/dashboard/hacker/reports', icon: FileText },
        { name: 'المكافآت', href: '/dashboard/hacker/bounties', icon: DollarSign },
        { name: 'البرامج', href: '/dashboard/hacker/programs', icon: Shield },
        { name: 'الملف الشخصي', href: '/dashboard/hacker/profile', icon: Users },
      ];
    }

    if (user.role === 'institution_admin') {
      return [
        ...commonItems,
        { name: 'التقارير', href: '/dashboard/institution/reports', icon: FileText },
        { name: 'البرامج', href: '/dashboard/institution/programs', icon: Shield },
        { name: 'المكافآت', href: '/dashboard/institution/bounties', icon: DollarSign },
        { name: 'الفريق', href: '/dashboard/institution/team', icon: Users },
        { name: 'التحليلات', href: '/dashboard/institution/analytics', icon: BarChart },
        { name: 'الإعدادات', href: '/dashboard/institution/settings', icon: Settings },
      ];
    }

    if (user.role === 'platform_admin') {
      return [
        ...commonItems,
        { name: 'المستخدمين', href: '/dashboard/admin/users', icon: Users },
        { name: 'المؤسسات', href: '/dashboard/admin/institutions', icon: Building },
        { name: 'التقارير', href: '/dashboard/admin/reports', icon: FileText },
        { name: 'الأمن', href: '/dashboard/admin/security', icon: Shield },
        { name: 'الإعدادات', href: '/dashboard/admin/settings', icon: Settings },
      ];
    }

    if (user.role === 'moderator') {
      return [
        ...commonItems,
        { name: 'مراجعة التقارير', href: '/dashboard/moderator/reports', icon: FileText },
        { name: 'النزاعات', href: '/dashboard/moderator/disputes', icon: AlertTriangle },
        { name: 'المحتوى الحساس', href: '/dashboard/moderator/sensitive', icon: Flag },
      ];
    }

    return commonItems;
  };

  const menuItems = getMenuItems();

  return (
    <div className="w-64 bg-gray-900 text-white h-screen sticky top-0">
      <div className="p-6">
        <h2 className="text-xl font-bold">
          {user?.role === 'hacker' && 'الباحث الأمني'}
          {user?.role === 'institution_admin' && 'المؤسسة'}
          {user?.role === 'platform_admin' && 'المشرف العام'}
          {user?.role === 'moderator' && 'المراجع'}
        </h2>
        <p className="text-gray-400 text-sm mt-1">لوحة التحكم</p>
      </div>

      <nav className="mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = router.pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex items-center px-6 py-3 text-sm transition-colors
                ${isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }
              `}
            >
              <Icon className="h-5 w-5 ml-3" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User info at bottom */}
      <div className="absolute bottom-0 w-full p-6 border-t border-gray-800">
        <div className="flex items-center">
          <div className="h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="font-bold">{user?.firstName?.charAt(0).toUpperCase()}</span>
          </div>
          <div className="mr-3">
            <p className="font-medium">{user?.firstName}</p>
            <p className="text-sm text-gray-400">
              {user?.role === 'hacker' && 'باحث أمني'}
              {user?.role === 'institution_admin' && 'مدير مؤسسة'}
              {user?.role === 'platform_admin' && 'مشرف عام'}
              {user?.role === 'moderator' && 'مراجع'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;