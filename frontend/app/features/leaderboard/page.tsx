
'use client'
import DefaultLayout from '@/components/DefaultLayout';

export default function LeaderboardPage() {

  // Mock data - in production, this would come from an API
  const leaderboardData = [
    { rank: 1, username: 'أحمد الحكيمي', points: 12500, totalBounties: 10000, reportsAccepted: 45, institution: 'جامعة صنعاء', joinDate: '2023-01-15', reputation: 95, trend: 'up' },
    { rank: 2, username: 'سارة العمري', points: 9800, totalBounties: 8500, reportsAccepted: 38, institution: 'شركة أمنية', joinDate: '2023-03-20', reputation: 92, trend: 'up' },
    { rank: 3, username: 'محمد النجار', points: 8700, totalBounties: 7500, reportsAccepted: 32, institution: 'مستقل', joinDate: '2023-02-10', reputation: 88, trend: 'down' },
    { rank: 4, username: 'فاطمة الزهراني', points: 7600, totalBounties: 6500, reportsAccepted: 28, institution: 'جامعة تعز', joinDate: '2023-04-05', reputation: 85, trend: 'up' },
    { rank: 5, username: 'علي الشميري', points: 6500, totalBounties: 5500, reportsAccepted: 25, institution: 'مطور ويب', joinDate: '2023-05-15', reputation: 82, trend: 'up' },
    { rank: 6, username: 'خالد الحربي', points: 5400, totalBounties: 4500, reportsAccepted: 22, institution: 'مهندس شبكات', joinDate: '2023-06-20', reputation: 78, trend: 'stable' },
    { rank: 7, username: 'نورة الجفري', points: 4300, totalBounties: 3500, reportsAccepted: 18, institution: 'مستقلة', joinDate: '2023-07-10', reputation: 75, trend: 'up' },
    { rank: 8, username: 'يوسف المقطري', points: 3200, totalBounties: 2500, reportsAccepted: 15, institution: 'طالب جامعي', joinDate: '2023-08-05', reputation: 70, trend: 'down' },
    { rank: 9, username: 'هدى الصباري', points: 2100, totalBounties: 1500, reportsAccepted: 12, institution: 'مطورة برمجيات', joinDate: '2023-09-15', reputation: 65, trend: 'up' },
    { rank: 10, username: 'زيد العبسي', points: 1000, totalBounties: 500, reportsAccepted: 8, institution: 'هاكر أخلاقي', joinDate: '2023-10-20', reputation: 60, trend: 'stable' },
  ];

  const monthlyRankings = [
    { month: 'يناير 2024', topPerformer: 'أحمد الحكيمي', points: 1500 },
    { month: 'ديسمبر 2023', topPerformer: 'سارة العمري', points: 1400 },
    { month: 'نوفمبر 2023', topPerformer: 'محمد النجار', points: 1300 },
    { month: 'أكتوبر 2023', topPerformer: 'فاطمة الزهراني', points: 1200 },
  ];

    return (


        <DefaultLayout>
        <></>
        </DefaultLayout>
    )
}