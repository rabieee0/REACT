"""
Management command: python manage.py seed_data
Creates sample users, modules, drills, quizzes, and notifications for NHCE.
"""
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from users.models import User
from modules.models import DisasterModule
from drills.models import Drill
from quizzes.models import Quiz, Question, Answer
from notifications.models import Notification, UserNotification


class Command(BaseCommand):
    help = 'Seed sample data for NHCE Disaster Preparedness System'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding NHCE data...')

        # Delete existing data to avoid duplicates
        User.objects.all().delete()
        DisasterModule.objects.all().delete()
        Drill.objects.all().delete()
        Quiz.objects.all().delete()
        Notification.objects.all().delete()

        # --- Users ---
        admin = User.objects.create_superuser(
            username='admin', email='admin@nhce.edu.in',
            password='admin123', role='admin',
            first_name='Admin', last_name='NHCE',
            institution='New Horizon College of Engineering'
        )
        teacher = User.objects.create_user(
            username='teacher1', email='teacher@nhce.edu.in',
            password='teacher123', role='teacher',
            first_name='Dr. Priya', last_name='Sharma',
            institution='New Horizon College of Engineering'
        )
        student = User.objects.create_user(
            username='student1', email='student@nhce.edu.in',
            password='student123', role='student',
            first_name='Rahul', last_name='Kumar',
            institution='New Horizon College of Engineering'
        )
        self.stdout.write('✓ Users created')

        # --- Modules ---
        modules_data = [
            {
                'title': 'Earthquake Safety Basics',
                'description': 'Learn how to stay safe during an earthquake at NHCE campus.',
                'content': '''During an earthquake at NHCE:
1. DROP to hands and knees immediately when shaking starts.
2. Take COVER under a sturdy desk or against an interior wall.
3. HOLD ON and protect your head and neck with your arms.
4. Stay away from windows, bookshelves, and heavy furniture.
5. Do NOT run outside during shaking — falling debris is dangerous.
6. After shaking stops, evacuate calmly using stairwells ONLY (not lifts).
7. Proceed to NHCE Main Ground assembly point near main gate.
8. Wait for roll call. Do not re-enter until cleared by authorities.

NHCE Tip: Stairwell A (Block A left end) and Stairwell B (Block A right end) are primary evacuation routes.''',
                'video_url': 'https://www.youtube.com/watch?v=dGHnMbdB5dQ',
                'disaster_type': 'earthquake',
                'order': 1,
            },
            {
                'title': 'Fire Evacuation Procedures',
                'description': 'Step-by-step fire evacuation guide for NHCE campus.',
                'content': '''Fire Emergency at NHCE:
1. Activate the nearest fire alarm pull station (at each floor stairwell).
2. Call 101 (Fire Brigade) and 112 (National Emergency).
3. Alert the Security Desk: Ext. 101.
4. Leave everything behind — do not collect belongings.
5. Stay low if there is smoke — crawl below smoke level.
6. Feel doors before opening — if hot, use alternative route.
7. Use STAIRWELLS ONLY — never use lifts.
8. Follow green exit signs to nearest stairwell A or B.
9. Assemble at NHCE Main Ground near main gate.
10. Wait for attendance roll call by your faculty.
11. Do NOT re-enter until fire department gives all-clear.

Fire extinguishers are at each floor corridor and lab entrance.''',
                'video_url': 'https://www.youtube.com/watch?v=ln3-NK3zxjc',
                'disaster_type': 'fire',
                'order': 2,
            },
            {
                'title': 'Flood Preparedness and Response',
                'description': 'How to prepare for and respond to flooding near NHCE.',
                'content': '''Flood Emergency at NHCE:

BEFORE:
1. Know your evacuation routes to upper floors.
2. Keep an emergency kit (torch, water, first aid) in your department.
3. Monitor IMD (India Meteorological Department) weather alerts.

DURING:
1. Move to upper floors immediately if ground floor floods.
2. Do NOT walk through floodwater — even 15cm can knock you down.
3. Stay away from storm drains and drainage channels on campus.
4. Avoid all electrical equipment near water.
5. Call 112 if trapped.

AFTER:
1. Wait for official all-clear from college administration.
2. Check for structural damage before re-entering ground floor.
3. Report damage to admin office: Ext. 100.''',
                'video_url': 'https://www.youtube.com/watch?v=nt5vIkfqsCA',
                'disaster_type': 'flood',
                'order': 3,
            },
            {
                'title': 'Chemical Hazard Response',
                'description': 'Handling chemical spills and hazardous material in NHCE labs.',
                'content': '''Chemical Hazard at NHCE Labs:

IMMEDIATE RESPONSE:
1. Alert everyone loudly — "Chemical spill! Evacuate!"
2. Evacuate the lab immediately — move upwind away from source.
3. Do NOT touch unknown substances or try to contain the spill.
4. Cover nose and mouth with cloth if available.
5. Close lab door as you leave (do not lock).
6. Call 112 and request HAZMAT team.
7. Alert Security: Ext. 101 and College Nurse: Ext. 200.

IF EXPOSED:
1. Flush affected skin or eyes with clean water for 15+ minutes.
2. Remove contaminated clothing carefully.
3. Call 108 (Ambulance) or go to College Nurse: Ext. 200.
4. Note the chemical name for medical personnel.

Eye wash stations and safety showers are in each chemistry and biology lab.''',
                'video_url': 'https://www.youtube.com/watch?v=5jCdgMaRREk',
                'disaster_type': 'chemical',
                'order': 4,
            },
            {
                'title': 'General Disaster Preparedness',
                'description': 'Overall preparedness guide for all NHCE students and staff.',
                'content': '''General Preparedness at NHCE:

KNOW YOUR CAMPUS:
1. Locate all emergency exits on your floor.
2. Know the two stairwell locations in Block A (both ends).
3. Assembly point: NHCE Main Ground near main gate.
4. Save emergency numbers: 112, 101, 108, 100.

EMERGENCY KIT (recommended for departments):
- First aid box
- Torch / flashlight
- Bottled water
- List of emergency contacts

REPORTING:
1. Report any safety hazard to Security: Ext. 101.
2. Report injuries to College Nurse: Ext. 200.
3. All emergencies: call 112 first, then notify admin.

STAY INFORMED:
- Follow NHCE official WhatsApp group for alerts.
- Attend mandatory disaster preparedness drills each semester.''',
                'video_url': 'https://www.youtube.com/watch?v=oHkCHDkPbEE',
                'disaster_type': 'general',
                'order': 5,
            },
        ]
        for m in modules_data:
            DisasterModule.objects.create(created_by=admin, **m)
        self.stdout.write('✓ Modules created')

        # --- Drills ---
        drills_data = [
            {
                'title': 'Semester Fire Evacuation Drill',
                'description': 'Mandatory fire evacuation drill for all NHCE students and staff.',
                'drill_type': 'fire',
                'status': 'scheduled',
                'scheduled_at': timezone.now() + timedelta(days=7),
                'duration_minutes': 20,
                'location': 'All Blocks — NHCE Campus',
                'instructions': 'When alarm sounds: leave everything, use nearest stairwell A or B, assemble at NHCE Main Ground. Faculty to take attendance.',
            },
            {
                'title': 'Earthquake Drop Drill',
                'description': 'Practice drop, cover, and hold-on procedures in all classrooms.',
                'drill_type': 'earthquake',
                'status': 'scheduled',
                'scheduled_at': timezone.now() + timedelta(days=14),
                'duration_minutes': 15,
                'location': 'All Classrooms — NHCE',
                'instructions': 'When drill signal sounds: DROP to floor, COVER under desk, HOLD ON 60 seconds. Then orderly evacuation via stairwells.',
            },
            {
                'title': 'Chemical Lab Emergency Drill',
                'description': 'Simulated chemical spill response for lab students and staff.',
                'drill_type': 'chemical',
                'status': 'scheduled',
                'scheduled_at': timezone.now() + timedelta(days=21),
                'duration_minutes': 30,
                'location': 'Chemistry and Biology Labs — NHCE',
                'instructions': 'Simulate spill response: alert, evacuate lab, use eye wash demonstration. HAZMAT team will show proper procedures.',
            },
        ]
        for d in drills_data:
            Drill.objects.create(created_by=teacher, **d)
        self.stdout.write('✓ Drills created')

        # --- Quizzes (one per disaster type) ---
        quizzes = [
            {
                'meta': {
                    'title': 'Earthquake Safety Quiz',
                    'description': 'Test your knowledge of earthquake preparedness at NHCE.',
                    'disaster_type': 'earthquake',
                    'passing_score': 70,
                    'time_limit_minutes': 15,
                },
                'questions': [
                    {
                        'text': 'What is the first action during an earthquake?',
                        'points': 2,
                        'answers': [
                            ('Run outside immediately', False),
                            ('Drop to hands and knees', True),
                            ('Call emergency services first', False),
                            ('Open all windows', False),
                        ]
                    },
                    {
                        'text': 'Where should you take cover during an earthquake inside a building?',
                        'points': 2,
                        'answers': [
                            ('Near a window for light', False),
                            ('In a lift or elevator', False),
                            ('Under a sturdy desk or table', True),
                            ('Near the main entrance door', False),
                        ]
                    },
                    {
                        'text': 'After shaking stops, how should you evacuate?',
                        'points': 1,
                        'answers': [
                            ('Use the lift — it is fastest', False),
                            ('Jump from window if on ground floor', False),
                            ('Use stairwells only', True),
                            ('Stay in the room and wait', False),
                        ]
                    },
                    {
                        'text': 'Where is the NHCE assembly point during an emergency?',
                        'points': 1,
                        'answers': [
                            ('College canteen', False),
                            ('NHCE Main Ground near main gate', True),
                            ('Nearest classroom', False),
                            ('College library', False),
                        ]
                    },
                ]
            },
            {
                'meta': {
                    'title': 'Fire Safety Assessment',
                    'description': 'Evaluate your fire safety knowledge for NHCE campus.',
                    'disaster_type': 'fire',
                    'passing_score': 75,
                    'time_limit_minutes': 10,
                },
                'questions': [
                    {
                        'text': 'What should you do before opening a door during a fire?',
                        'points': 2,
                        'answers': [
                            ('Open it quickly to escape faster', False),
                            ('Feel the door for heat first', True),
                            ('Break it down', False),
                            ('Knock loudly', False),
                        ]
                    },
                    {
                        'text': 'Which number do you call for the Fire Brigade in India?',
                        'points': 1,
                        'answers': [
                            ('911', False),
                            ('100', False),
                            ('101', True),
                            ('108', False),
                        ]
                    },
                    {
                        'text': 'If there is smoke, you should:',
                        'points': 2,
                        'answers': [
                            ('Stand upright and run', False),
                            ('Stay low and crawl below the smoke', True),
                            ('Open windows to clear smoke', False),
                            ('Wait for smoke to clear', False),
                        ]
                    },
                    {
                        'text': 'During a fire evacuation at NHCE, you should:',
                        'points': 1,
                        'answers': [
                            ('Take your laptop and bag first', False),
                            ('Use the lift for speed', False),
                            ('Leave everything and use the stairwell', True),
                            ('Go back to collect belongings', False),
                        ]
                    },
                ]
            },
            {
                'meta': {
                    'title': 'Flood Preparedness Quiz',
                    'description': 'Test your knowledge of flood safety procedures.',
                    'disaster_type': 'flood',
                    'passing_score': 70,
                    'time_limit_minutes': 10,
                },
                'questions': [
                    {
                        'text': 'During a flood, you should move to:',
                        'points': 2,
                        'answers': [
                            ('The ground floor near exits', False),
                            ('Upper floors or high ground', True),
                            ('The basement for safety', False),
                            ('Stay at your current location', False),
                        ]
                    },
                    {
                        'text': 'How shallow can floodwater be and still knock an adult off their feet?',
                        'points': 1,
                        'answers': [
                            ('1 metre', False),
                            ('50 cm', False),
                            ('15 cm', True),
                            ('Only deep water is dangerous', False),
                        ]
                    },
                    {
                        'text': 'Which of these is dangerous during flooding?',
                        'points': 2,
                        'answers': [
                            ('Moving to upper floors', False),
                            ('Using electrical equipment near water', True),
                            ('Calling 112 for help', False),
                            ('Staying away from storm drains', False),
                        ]
                    },
                ]
            },
            {
                'meta': {
                    'title': 'Chemical Lab Safety Quiz',
                    'description': 'Test your lab safety and chemical hazard knowledge.',
                    'disaster_type': 'chemical',
                    'passing_score': 80,
                    'time_limit_minutes': 12,
                },
                'questions': [
                    {
                        'text': 'If you spill a chemical on your skin, you should:',
                        'points': 2,
                        'answers': [
                            ('Wipe it off with a cloth', False),
                            ('Flush with water for 15+ minutes immediately', True),
                            ('Apply neutralizer cream', False),
                            ('Wait and observe the reaction', False),
                        ]
                    },
                    {
                        'text': 'During a chemical spill evacuation, which direction should you move?',
                        'points': 2,
                        'answers': [
                            ('Downwind toward the exits', False),
                            ('Upwind away from the source', True),
                            ('Directly toward the spill to assess it', False),
                            ('Stay in the lab until help arrives', False),
                        ]
                    },
                    {
                        'text': 'What should you do with the lab door when evacuating due to a chemical spill?',
                        'points': 1,
                        'answers': [
                            ('Leave it wide open', False),
                            ('Lock it to prevent others entering', False),
                            ('Close it without locking', True),
                            ('Break it open for ventilation', False),
                        ]
                    },
                ]
            },
            {
                'meta': {
                    'title': 'General Emergency Preparedness',
                    'description': 'Overall NHCE emergency preparedness knowledge check.',
                    'disaster_type': 'general',
                    'passing_score': 70,
                    'time_limit_minutes': 10,
                },
                'questions': [
                    {
                        'text': 'What is India\'s single national emergency number?',
                        'points': 1,
                        'answers': [
                            ('911', False),
                            ('999', False),
                            ('112', True),
                            ('100', False),
                        ]
                    },
                    {
                        'text': 'Which number do you call for an ambulance in India?',
                        'points': 1,
                        'answers': [
                            ('101', False),
                            ('104', False),
                            ('108', True),
                            ('100', False),
                        ]
                    },
                    {
                        'text': 'How do you reach the NHCE College Nurse?',
                        'points': 1,
                        'answers': [
                            ('Ext. 001', False),
                            ('Ext. 200', True),
                            ('Ext. 101', False),
                            ('Ext. 300', False),
                        ]
                    },
                ]
            },
        ]

        for quiz_data in quizzes:
            quiz = Quiz.objects.create(created_by=admin, **quiz_data['meta'])
            for i, q_data in enumerate(quiz_data['questions']):
                answers = q_data.pop('answers')
                q = Question.objects.create(quiz=quiz, order=i + 1, **q_data)
                for text, correct in answers:
                    Answer.objects.create(question=q, text=text, is_correct=correct)
        self.stdout.write('✓ Quizzes created (5 types)')

        # --- Notifications ---
        notif1 = Notification.objects.create(
            title='Welcome to NHCE Disaster Preparedness System',
            body='Complete your profile and start with the Fire Evacuation Procedures module. A fire drill is scheduled next week — check the Drills section.',
            notification_type='general',
            target_role='all',
            created_by=admin,
        )
        notif2 = Notification.objects.create(
            title='Fire Drill Scheduled — Next Week',
            body='Mandatory fire evacuation drill scheduled. Review the Fire Evacuation Procedures module. Assembly point: NHCE Main Ground near main gate.',
            notification_type='drill',
            target_role='all',
            is_emergency=False,
            created_by=admin,
        )
        for user in [admin, teacher, student]:
            UserNotification.objects.create(notification=notif1, user=user)
            UserNotification.objects.create(notification=notif2, user=user)
        self.stdout.write('✓ Notifications created')

        self.stdout.write(self.style.SUCCESS('\n✅ NHCE Seed complete!'))
        self.stdout.write('Credentials:')
        self.stdout.write('  admin / admin123')
        self.stdout.write('  teacher1 / teacher123')
        self.stdout.write('  student1 / student123')