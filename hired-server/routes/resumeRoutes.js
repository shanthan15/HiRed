import express from 'express';

import * as resumeController from '../controllers/resumeController.js';
import cors from 'cors';

const router = express.Router();

const tag = "[resumeRoutes]";
router.use(cors());
router.get('/', async (req, res) => {
    try {
        await resumeController.getResumeATS(req, res);
    } catch (error) {
        console.error(tag, error.message);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/', async (req, res) => {
    try {
        await resumeController.resumeScore(req, res);
    } catch (error) {
        console.error(tag, error);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/generate', async (req, res) => {
    try {
        await resumeController.generateResume(req, res);
    } catch (error) {
        console.error(tag, error.message);
        res.status(500).send('Internal Server Error');
    }
});

router.get('/linkedin', async (req, res) => {
    try {
        res.json({
            "public_identifier": "krishna-vaibhav-yadlapalli",
            "profile_pic_url": "https://media.licdn.com/dms/image/v2/D4E03AQFT2i0gDaxV8A/profile-displayphoto-shrink_800_800/B4EZRiNg4rHMAg-/0/1736814497683?e=1747872000&v=beta&t=K03RXAw4K4wbN0qYB3eKY_RzDCi3Bva-mJgO9J9MDuw",
            "background_cover_image_url": "https://media.licdn.com/dms/image/v2/D4E16AQFcmfyR2BHd8A/profile-displaybackgroundimage-shrink_350_1400/profile-displaybackgroundimage-shrink_350_1400/0/1719351232375?e=1747872000&v=beta&t=cTRo6V0_Hjfbl9qBKOgEqQd237hdnUgkipkLa1jRu_Q",
            "first_name": "Krishna Vaibhav",
            "last_name": "Yadlapalli",
            "full_name": "Krishna Vaibhav Yadlapalli",
            "follower_count": 115,
            "occupation": "Research and Development Project Assistant at MyTech Lab",
            "headline": "Master's in Applied Computer Science Student | Unix Badge Holder, Splunk Certified, ServiceNow Administrator.",
            "summary": "With a foundation in computer science from Chandigarh University and ongoing master's studies in Applied Computer Science at Dalhousie University, my analytical skills are continually sharpened. At Cognizant, my role as a Programmer Analyst Trainee enabled me to engage with technologies like GitHub, Continuous Integration, and Terraform, enhancing my technical proficiency.\n\nMy commitment to cybersecurity is evident through certifications in Unix and SQL, and my passion for security and data visualization is integrated into my academic and professional pursuits. Our team's dedication to finding and resolving vulnerabilities reflects the collaborative and dynamic nature of my work, always aiming to contribute to more secure and efficient systems.",
            "country": "CA",
            "country_full_name": "Canada",
            "city": "Halifax",
            "state": "Nova Scotia",
            "experiences": [
            {
                "starts_at": {
                "day": 1,
                "month": 9,
                "year": 2024
                },
                "ends_at": {
                "day": 31,
                "month": 12,
                "year": 2024
                },
                "company": "MyTech Lab",
                "company_linkedin_profile_url": null,
                "company_facebook_profile_url": null,
                "title": "Research and Development Project Assistant",
                "description": "fsdfsdfsdfsdf",
                "location": "Halifax, Nova Scotia, Canada",
                "logo_url": null
            },
            {
                "starts_at": {
                "day": 1,
                "month": 9,
                "year": 2024
                },
                "ends_at": {
                "day": 31,
                "month": 12,
                "year": 2024
                },
                "company": "Dalhousie University",
                "company_linkedin_profile_url": "https://www.linkedin.com/school/dalhousie-university/",
                "company_facebook_profile_url": null,
                "title": "Teaching Assistant and Marker - CSCI 2100",
                "description": "ghdgsdfgsdrtgsdfgsdf",
                "location": "Halifax, Nova Scotia, Canada",
                "logo_url": "https://media.licdn.com/dms/image/v2/C560BAQHfPPsx3l1srQ/company-logo_400_400/company-logo_400_400/0/1654526060264/dalhousie_university_logo?e=1750291200&v=beta&t=MlRIrzMXj_R4E5xWdTNgzVwUhPPX2m0-bB5bqNlm94s"
            },
            {
                "starts_at": {
                "day": 1,
                "month": 3,
                "year": 2022
                },
                "ends_at": {
                "day": 31,
                "month": 12,
                "year": 2022
                },
                "company": "Cognizant Technology Solutions",
                "company_linkedin_profile_url": "https://www.linkedin.com/company/cognizant/",
                "company_facebook_profile_url": null,
                "title": "Programmer Analyst Trainee",
                "description": "rtyhwertyghsdfghsdfgsdrtgsdfgsdf",
                "location": "Hyderabad, Telangana, India",
                "logo_url": "https://s3.us-west-000.backblazeb2.com/proxycurl/company/cognizant/profile?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=0004d7f56a0400b0000000001%2F20250317%2Fus-west-000%2Fs3%2Faws4_request&X-Amz-Date=20250317T233220Z&X-Amz-Expires=1800&X-Amz-SignedHeaders=host&X-Amz-Signature=f221a1f35cb3bfca7b4e7d37d6e481528e3874d866b4330ac6b7f915736c26d5"
            }
            ],
            "education": [
            {
                "starts_at": {
                "day": 1,
                "month": 9,
                "year": 2023
                },
                "ends_at": {
                "day": 31,
                "month": 12,
                "year": 2024
                },
                "field_of_study": "Applied Computer Science",
                "degree_name": "Master's degree",
                "school": "Dalhousie University",
                "school_linkedin_profile_url": "https://www.linkedin.com/school/dalhousie-university/",
                "school_facebook_profile_url": null,
                "description": null,
                "logo_url": "https://s3.us-west-000.backblazeb2.com/proxycurl/company/dalhousie-university/profile?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=0004d7f56a0400b0000000001%2F20250317%2Fus-west-000%2Fs3%2Faws4_request&X-Amz-Date=20250317T233220Z&X-Amz-Expires=1800&X-Amz-SignedHeaders=host&X-Amz-Signature=42278e3fc6b0ec0b2279b7e88e25c711569fa1c1576157790e67f850248ae82d",
                "grade": null,
                "activities_and_societies": null
            },
            {
                "starts_at": {
                "day": 1,
                "month": 1,
                "year": 2018
                },
                "ends_at": {
                "day": 31,
                "month": 1,
                "year": 2022
                },
                "field_of_study": "Computer Science",
                "degree_name": "Bachelor's degree",
                "school": "CHANDIGARH UNIVERSITY",
                "school_linkedin_profile_url": "https://www.linkedin.com/school/chandigarh-university/",
                "school_facebook_profile_url": null,
                "description": null,
                "logo_url": "https://s3.us-west-000.backblazeb2.com/proxycurl/company/chandigarh-university/profile?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=0004d7f56a0400b0000000001%2F20250317%2Fus-west-000%2Fs3%2Faws4_request&X-Amz-Date=20250317T233220Z&X-Amz-Expires=1800&X-Amz-SignedHeaders=host&X-Amz-Signature=d1358ffc27515b35968fdd839be8bfdcdac5c3d8541a22b5ca733dbc6a604d89",
                "grade": null,
                "activities_and_societies": null
            }
            ],
            "languages": [],
            "languages_and_proficiencies": [],
            "accomplishment_organisations": [],
            "accomplishment_publications": [],
            "accomplishment_honors_awards": [],
            "accomplishment_patents": [],
            "accomplishment_courses": [],
            "accomplishment_projects": [
            {
                "starts_at": {
                "day": 1,
                "month": 1,
                "year": 2024
                },
                "ends_at": {
                "day": 30,
                "month": 4,
                "year": 2024
                },
                "title": "GoDine",
                "description": "● Developed a full-stack web application using React Framework, NodeJS, MongoDB, and Bootstrap.\n● Implemented JWT token and cryptography methods for secure user authentication and data protection\nimproving user access security by 20%.\n● Enhanced user experience by implementing features for booking restaurant reservations, managing profiles,\nand exploring restaurant options, leading to a 40% increase in user engagement.\n● Optimized deployment workflows through automation, achieving a 30% reduction in manual tasks and\na 25% faster time-to-market by implementing a fully automated CI/CD pipeline on GitLab.",
                "url": null
            },
            {
                "starts_at": {
                "day": 1,
                "month": 9,
                "year": 2023
                },
                "ends_at": {
                "day": 31,
                "month": 12,
                "year": 2023
                },
                "title": "ActiClass",
                "description": "● Constructed a cross-platform mobile application that gamifies class interactions with attendance\ntracking using GPS.\n● Created the app using React Native for Android and iOS platforms, increasing student participation.\n● Streamlined CI/CD pipelines for the product, accelerating development cycles by 25% and refining version\ncontrol processes.\n● Test coverage above 90% using JUnit testing with over 140 test cases.",
                "url": null
            }
            ],
            "accomplishment_test_scores": [],
            "volunteer_work": [],
            "certifications": [
            {
                "starts_at": {
                "day": 1,
                "month": 4,
                "year": 2021
                },
                "ends_at": null,
                "name": "Splunk 7.x Fundamentals Part 1",
                "license_number": "2244d670-345c-3a89-bdf4-825cdfc81024",
                "display_source": "splunk.com",
                "authority": "Splunk",
                "url": "https://education.splunk.com/award/completion/2244d670-345c-3a89-bdf4-825cdfc81024"
            },
            {
                "starts_at": {
                "day": 1,
                "month": 12,
                "year": 2020
                },
                "ends_at": null,
                "name": "Android Badge",
                "license_number": "PTLA0517",
                "display_source": "pentesterlab.com",
                "authority": "PentesterLab",
                "url": "https://pentesterlab.com/profile/3d5faa4cfb848b96585f7f3ba1"
            },
            {
                "starts_at": {
                "day": 1,
                "month": 12,
                "year": 2020
                },
                "ends_at": null,
                "name": "Security Intelligence Engineer 2018 - Explorer Award",
                "license_number": null,
                "display_source": "youracclaim.com",
                "authority": "IBM",
                "url": "https://www.youracclaim.com/badges/e12da207-2934-4400-b1ee-16fa9f9c3583?source=linked_in_profile"
            },
            {
                "starts_at": {
                "day": 1,
                "month": 12,
                "year": 2020
                },
                "ends_at": null,
                "name": "Unix Badge",
                "license_number": "PTLU6530.pdf",
                "display_source": "pentesterlab.com",
                "authority": "PentesterLab",
                "url": "https://pentesterlab.com/profile/3d5faa4cfb848b96585f7f3ba1"
            },
            {
                "starts_at": {
                "day": 1,
                "month": 6,
                "year": 2020
                },
                "ends_at": null,
                "name": "Ethical Hacking",
                "license_number": "7BD903BE-E111-B458-C63F-342E2D7FD84E",
                "display_source": "internshala.com",
                "authority": "Internshala",
                "url": "https://trainings.internshala.com/verify_certificate?certificate_number=7BD903BE-E111-B458-C63F-342E2D7FD84E"
            },
            {
                "starts_at": {
                "day": 1,
                "month": 4,
                "year": 2020
                },
                "ends_at": null,
                "name": "Capstone: Retrieving, Processing, and Visualizing Data with Python",
                "license_number": "FHZP7WNDHD5W",
                "display_source": "coursera.org",
                "authority": "Coursera",
                "url": "https://www.coursera.org/account/accomplishments/verify/FHZP7WNDHD5W"
            },
            {
                "starts_at": {
                "day": 1,
                "month": 4,
                "year": 2020
                },
                "ends_at": null,
                "name": "Databases and SQL for Data Science",
                "license_number": "5Y4G6KPUA3PS",
                "display_source": "coursera.org",
                "authority": "Coursera",
                "url": "https://www.coursera.org/account/accomplishments/verify/5Y4G6KPUA3PS"
            }
            ],
            "connections": 111,
            "people_also_viewed": [
            {
                "link": "https://www.linkedin.com/in/princesskachhadiya",
                "name": "Princess Kachhadiya",
                "summary": "Actively Seeking Full-Time Opportunities| Ex-Cognizant Software Engineer| Graduate Student at Dalhousie University",
                "location": null
            },
            {
                "link": "https://www.linkedin.com/in/pratik-sakaria-9660a6151",
                "name": "Pratik Sakaria",
                "summary": "Software Developer | Backend & Fullstack Engineer | Cloud & Data Engineering Enthusiast | MSc in Applied Computer Science | Ex-Newgen | Ex-LTIMindtree",
                "location": null
            },
            {
                "link": "https://www.linkedin.com/in/divyank-shah-9b790419a",
                "name": "Divyank Shah",
                "summary": "Actively Seeking Full-time Opportunities | Master of Applied Computer Science at Dalhousie University | AWS Cloud 1x Certified | Cloud Computing Beginner | Software Developer",
                "location": null
            },
            {
                "link": "https://www.linkedin.com/in/arihant-dugar-94a056b5",
                "name": "Arihant Dugar",
                "summary": "Psyncopate, Inc | Master of Applied Computer Science at Dalhousie University | Ex-CME Groups | Ex-PropertyGuru Group",
                "location": null
            },
            {
                "link": "https://www.linkedin.com/in/nikita-davies-3b7911183",
                "name": "Nikita Davies",
                "summary": "Software Developer Co-op @ Absolute | Master of Applied Computer Science Student at Dalhousie University",
                "location": null
            },
            {
                "link": "https://www.linkedin.com/in/jeet--jani",
                "name": "Jeet Jani",
                "summary": "Full-Stack AI Developer | AWS Certified Cloud Practitioner | DevOps",
                "location": null
            },
            {
                "link": "https://www.linkedin.com/in/md-ahnaf-monwar",
                "name": "Md Ahnaf Monwar",
                "summary": "Digital Skills Instructor @ MetroWorks |Bachelor of Applied Computer Science @ Dalhousie University",
                "location": null
            },
            {
                "link": "https://www.linkedin.com/in/vaibhav-ramchandani",
                "name": "Vaibhav Ramchandani",
                "summary": "Software Engineering Intern @ Shopify | Master of Applied Computer Science @ Dalhousie University",
                "location": null
            },
            {
                "link": "https://www.linkedin.com/in/nisarg-vaghela",
                "name": "Nisarg Vaghela",
                "summary": "Software Engineer | Generative AI | Data Science | Master of Applied Computer Science @ Dalhousie University",
                "location": null
            },
            {
                "link": "https://www.linkedin.com/in/arashtashakori",
                "name": "Arash Tashakori",
                "summary": "Fourth-year Computer Science Student at Dalhousie University, Software Intern at Rayleigh Solar Tech",
                "location": null
            }
            ],
            "recommendations": [],
            "activities": [],
            "similarly_named_profiles": [],
            "articles": [],
            "groups": [],
            "skills": [],
            "inferred_salary": null,
            "gender": null,
            "birth_date": null,
            "industry": null,
            "extra": null,
            "interests": [],
            "personal_emails": [],
            "personal_numbers": []
        });
    } catch (error) {
        console.error(tag, error.message);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/linkedin', async (req, res) => {
    try {
        await resumeController.getLinkedinProfile(req, res);
    } catch (error) {
        console.error(tag, error.message);
        res.status(500).send('Internal Server Error');
    }
});

export { router as resumeRoutes };