"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Clearing database...');
    await prisma.assignmentSubmission.deleteMany({});
    await prisma.assignment.deleteMany({});
    await prisma.quizSubmission.deleteMany({});
    await prisma.quizQuestion.deleteMany({});
    await prisma.quiz.deleteMany({});
    await prisma.lessonProgress.deleteMany({});
    await prisma.enrollment.deleteMany({});
    await prisma.lesson.deleteMany({});
    await prisma.module.deleteMany({});
    await prisma.course.deleteMany({});
    await prisma.user.deleteMany({});
    console.log('Creating users...');
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);
    const admin = await prisma.user.create({
        data: {
            email: 'admin@lms.com',
            name: 'System Admin',
            passwordHash,
            role: 'ADMIN',
        },
    });
    const instructor = await prisma.user.create({
        data: {
            email: 'instructor@lms.com',
            name: 'Dr. Jane Doe',
            passwordHash,
            role: 'INSTRUCTOR',
        },
    });
    const student = await prisma.user.create({
        data: {
            email: 'student@lms.com',
            name: 'Alice Smith',
            passwordHash,
            role: 'STUDENT',
        },
    });
    console.log('Creating courses...');
    const course1 = await prisma.course.create({
        data: {
            title: 'Introduction to Cyber-Physical Systems',
            description: 'Learn the fundamentals of Cyber-Physical Systems (CPS), bridging physical processes with computational algorithms. Topics include sensors, actuators, feedback loops, and real-world system designs in smart grids, automotive systems, and medical devices.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
            category: 'Engineering',
            level: 'BEGINNER',
            instructorId: instructor.id,
        },
    });
    const course2 = await prisma.course.create({
        data: {
            title: 'Advanced Distributed Systems',
            description: 'Explore state-of-the-art topics in distributed systems. Understand consensus models, Paxos, Raft, event sourcing, replication, partition tolerance, and high-performance server architectures.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
            category: 'Computer Science',
            level: 'ADVANCED',
            instructorId: instructor.id,
        },
    });
    console.log('Creating modules and lessons for Course 1...');
    const c1m1 = await prisma.module.create({
        data: {
            title: 'Getting Started with CPS',
            description: 'Introduction and historical overview of Cyber-Physical Systems.',
            order: 1,
            courseId: course1.id,
        },
    });
    await prisma.lesson.create({
        data: {
            title: 'What are Cyber-Physical Systems?',
            content: `## What are Cyber-Physical Systems (CPS)?
      
Cyber-Physical Systems (CPS) are integrations of computation, networking, and physical processes. Embedded computers and networks monitor and control the physical processes, with feedback loops where physical processes affect computations and vice versa.

### Core Components
1. **Physical Entities**: The mechanical, biological, or chemical systems being controlled.
2. **Sensors**: Measure physical properties (e.g., temperature, velocity).
3. **Actuators**: Directly influence the physical state (e.g., motors, heaters).
4. **Computation**: Microcontrollers, edge devices, or cloud nodes that run control algorithms.
5. **Communication Networks**: Wirelessly or physically connect sensors, controllers, and actuators.

### Typical Applications
- **Smart Grids**: Optimizing power delivery based on real-time sensor data.
- **Autonomous Vehicles**: Cars that sense obstacles and automatically brake or steer.
- **Robotics & Industrial Automation**: High-precision assembly lines.
- **Medical Devices**: Pacemakers and insulin pumps with real-time feedback loops.`,
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
            fileUrl: 'https://example.com/slides/what-is-cps.pdf',
            order: 1,
            moduleId: c1m1.id,
        },
    });
    await prisma.lesson.create({
        data: {
            title: 'Real-world Applications of CPS',
            content: `## Case Studies in Cyber-Physical Systems
      
In this lesson, we will cover major industrial domains that rely heavily on CPS architectures.

### 1. Smart Grid Technology
Smart grids integrate electricity distribution with digital communication technology. They gather data from smart meters and adjust generation and routing automatically.

### 2. Autonomous Transportation
Modern autonomous vehicles use LiDAR, radar, cameras, and GPS to capture environmental data. A real-time control system processes this data to coordinate acceleration, braking, and steering.

### 3. Medical CPS
Device networks in hospitals monitor patient vitals and trigger warnings. Advanced closed-loop systems (like artificial pancreas systems) automatically dispense medicine based on continuous glucose monitors.`,
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
            order: 2,
            moduleId: c1m1.id,
        },
    });
    const c1m2 = await prisma.module.create({
        data: {
            title: 'Sensors and Actuators',
            description: 'Understanding hardware integration and physical interfacing.',
            order: 2,
            courseId: course1.id,
        },
    });
    await prisma.lesson.create({
        data: {
            title: 'Introduction to Sensors',
            content: `## Sensors: The Eyes and Ears of CPS
      
Sensors are devices that measure physical properties and convert them into electrical signals.

### Classification of Sensors
- **Analog vs. Digital**: Analog sensors output continuous voltage, whereas digital sensors output serialized binary data.
- **Active vs. Passive**: Active sensors require external power to operate (e.g., ultrasonic distance sensors); passive sensors detect changes without external excitation (e.g., thermocouples).
- **Physical Property**: Temperature, Pressure, Acceleration, Proximity, Light, etc.`,
            order: 1,
            moduleId: c1m2.id,
        },
    });
    console.log('Creating quiz for Course 1, Module 2...');
    const quiz1 = await prisma.quiz.create({
        data: {
            title: 'Sensors & Actuators Quiz',
            description: 'Test your understanding of sensor classifications and actuator dynamics.',
            moduleId: c1m2.id,
        },
    });
    await prisma.quizQuestion.createMany({
        data: [
            {
                questionText: 'Which of the following is a device that converts an electrical signal into a physical movement?',
                options: JSON.stringify(['Sensor', 'Actuator', 'Transducer', 'Microcontroller']),
                correctAnswer: 'Actuator',
                quizId: quiz1.id,
            },
            {
                questionText: 'True or False: SQLite is a client-server database architecture.',
                options: JSON.stringify(['True', 'False']),
                correctAnswer: 'False',
                quizId: quiz1.id,
            },
            {
                questionText: 'What is the primary characteristic of an active sensor?',
                options: JSON.stringify([
                    'It does not need an external power source.',
                    'It requires an external power source to operate.',
                    'It only measures temperature.',
                    'It operates strictly via Bluetooth.',
                ]),
                correctAnswer: 'It requires an external power source to operate.',
                quizId: quiz1.id,
            },
        ],
    });
    console.log('Creating modules and lessons for Course 2...');
    const c2m1 = await prisma.module.create({
        data: {
            title: 'Consensus Algorithms',
            description: 'Solving the problem of agreement in distributed networks.',
            order: 1,
            courseId: course2.id,
        },
    });
    await prisma.lesson.create({
        data: {
            title: 'Paxos and Raft Explained',
            content: `## Consensus in Distributed Systems
      
Consensus is a fundamental problem in distributed computing where multiple independent nodes must agree on a single data value or system state.

### The Problem
In a network, nodes can crash, messages can be delayed or lost, and network partitions can occur. How do we ensure all active nodes maintain an identical state machine?

### Paxos vs. Raft
- **Paxos**: The classical consensus algorithm. Known for being mathematically rigorous but notoriously difficult to understand and implement in practice.
- **Raft**: Designed specifically to be understandable. It decomposes consensus into key sub-problems: Leader Election, Log Replication, and Safety.`,
            order: 1,
            moduleId: c2m1.id,
        },
    });
    console.log('Creating assignment for Course 2...');
    await prisma.assignment.create({
        data: {
            title: 'Raft Consensus Simulation Assignment',
            instruction: `### Assignment Guidelines
      
Write a detailed analysis or code simulation demonstrating Raft leader election. 

#### Requirements
1. Describe how heartbeat messages prevent election timeouts.
2. Outline the steps a candidate node takes when initiating an election.
3. Submit a document (PDF/Markdown) or a Link to a GitHub repository containing your simulation.

#### Submission Format
Submit your text summary or a link to your code repository below.`,
            dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 days from now
            moduleId: c2m1.id,
        },
    });
    console.log('Enrolling student in Course 1...');
    await prisma.enrollment.create({
        data: {
            studentId: student.id,
            courseId: course1.id,
            progress: 0.0,
        },
    });
    console.log('Database seeded successfully!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
