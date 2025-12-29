import { EducationLevel, QuestionAnswer, CareerPath } from '../context/AppContext';

// Generate career paths based on education level and answers
export function generateCareerPaths(educationLevel: EducationLevel, answers: QuestionAnswer[]): CareerPath[] {
  const interestAnswer = answers.find(a => a.questionId === 'interest');
  const strengthAnswer = answers.find(a => a.questionId === 'strength');
  
  const paths: CareerPath[] = [];

  // Check for tech/creative interests
  if (interestAnswer?.answer === 'Mathematics & Logic' || strengthAnswer?.answer === 'Problem Solving') {
    paths.push({
      id: 'software-engineer',
      title: 'Software Engineer',
      description: 'Build applications and systems that run the world.',
      educationLevel: educationLevel === '10th' ? 'After 12th' : educationLevel === '12th' ? 'After 12th' : 'Current Level',
      isTopMatch: true,
      prerequisites: educationLevel === '10th' ? 'After 12th' : educationLevel === '12th' ? 'After 12th' : 'BTech/BE',
      growthPotential: 'High demand in next 5 years',
      skills: ['Communication', 'Analysis', 'Leadership', 'Planning'],
      tools: ['Communication', 'Analysis', 'Leadership', 'Planning'],
      roadmap: [
        {
          id: 'degree',
          label: 'DEGREE',
          title: 'B.Tech in Computer Science',
          description: '4-year undergraduate degree focusing on computing fundamentals.',
          type: 'degree'
        },
        {
          id: 'domain',
          label: 'DOMAIN',
          title: 'Full Stack Development',
          description: 'Specialize in building complete web applications from frontend to backend.',
          type: 'domain'
        },
        {
          id: 'role',
          label: 'ROLE',
          title: 'Senior Developer',
          description: 'Lead development teams and architect complex software systems.',
          type: 'role'
        }
      ]
    });
  }

  if (interestAnswer?.answer === 'Art & Design' || strengthAnswer?.answer === 'Creative Thinking') {
    paths.push({
      id: 'ux-ui-designer',
      title: 'UX/UI Designer',
      description: 'Design intuitive and beautiful digital experiences.',
      educationLevel: educationLevel === '10th' ? 'After 12th' : educationLevel === '12th' ? 'After 12th' : 'Current Level',
      isTopMatch: paths.length === 0,
      prerequisites: educationLevel === '10th' ? 'After 12th' : educationLevel === '12th' ? 'After 12th' : 'Any Degree',
      growthPotential: 'Growing demand in tech industry',
      skills: ['Creativity', 'User Research', 'Visual Design', 'Prototyping'],
      tools: ['Figma', 'Adobe XD', 'Sketch', 'Prototyping Tools'],
      roadmap: [
        {
          id: 'degree',
          label: 'DEGREE',
          title: 'Bachelor in Design',
          description: '4-year degree in Design, HCI, or related field.',
          type: 'degree'
        },
        {
          id: 'domain',
          label: 'DOMAIN',
          title: 'UI/UX Design',
          description: 'Focus on user interface and experience design for digital products.',
          type: 'domain'
        },
        {
          id: 'role',
          label: 'ROLE',
          title: 'Lead Designer',
          description: 'Lead design teams and shape product vision.',
          type: 'role'
        }
      ]
    });
  }

  // Add Data Science path
  if (interestAnswer?.answer === 'Science & Biology' || strengthAnswer?.answer === 'Analytical Thinking') {
    paths.push({
      id: 'data-scientist',
      title: 'Data Scientist',
      description: 'Analyze data and build models to solve business problems.',
      educationLevel: educationLevel === '10th' ? 'After 12th' : educationLevel === '12th' ? 'After 12th' : 'Current Level',
      isTopMatch: paths.length === 0,
      prerequisites: 'BTech/MSc in related field',
      growthPotential: 'Extremely high demand',
      skills: ['Statistics', 'Programming', 'Machine Learning', 'Data Analysis'],
      tools: ['Python', 'R', 'SQL', 'TensorFlow'],
      roadmap: [
        {
          id: 'degree',
          label: 'DEGREE',
          title: 'B.Tech in CS/Statistics',
          description: '4-year degree with focus on mathematics and computing.',
          type: 'degree'
        },
        {
          id: 'domain',
          label: 'DOMAIN',
          title: 'Data Science & ML',
          description: 'Specialize in machine learning and data analysis.',
          type: 'domain'
        },
        {
          id: 'role',
          label: 'ROLE',
          title: 'Senior Data Scientist',
          description: 'Lead data initiatives and build AI solutions.',
          type: 'role'
        }
      ]
    });
  }

  // Ensure at least 2 paths
  if (paths.length < 2) {
    paths.push({
      id: 'product-manager',
      title: 'Product Manager',
      description: 'Guide product development and strategy.',
      educationLevel: 'Current Level',
      prerequisites: 'Any Graduate Degree',
      growthPotential: 'High growth potential',
      skills: ['Strategy', 'Communication', 'Analytics', 'Leadership'],
      tools: ['Analytics Tools', 'Project Management', 'User Research'],
      roadmap: [
        {
          id: 'degree',
          label: 'DEGREE',
          title: 'Any Bachelor Degree',
          description: 'Graduate degree in any field with business focus.',
          type: 'degree'
        },
        {
          id: 'domain',
          label: 'DOMAIN',
          title: 'Product Management',
          description: 'Focus on product strategy and development.',
          type: 'domain'
        },
        {
          id: 'role',
          label: 'ROLE',
          title: 'Senior Product Manager',
          description: 'Lead product teams and drive product vision.',
          type: 'role'
        }
      ]
    });
  }

  return paths;
}
