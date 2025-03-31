// test/StudentService.test.js
import { jest } from '@jest/globals';
import StudentService from '../services/RecruiterStudentService.js';

// Mock static methods
const mockFind = jest.fn();
const mockFindById = jest.fn();

// Fake Student model constructor
class FakeStudent {
  constructor(data) {
    Object.assign(this, data);
  }
  
  toObject() {
    return { ...this };
  }
}

// Attach static methods to fake model
FakeStudent.find = mockFind;
FakeStudent.findById = mockFindById;

describe('StudentService', () => {
  let service;
  const studentId1 = '507f191e810c19729de860ea';
  const studentId2 = '507f191e810c19729de860eb';
  const universityMock = { name: 'Test University' };

  beforeEach(() => {
    // Create service instance with fake model
    service = new StudentService(FakeStudent);
    jest.clearAllMocks();
  });

  describe('getStudentsByIds', () => {
    it('should return formatted students with university names', async () => {
      const mockStudents = [
        new FakeStudent({ 
          _id: studentId1, 
          name: 'John Doe',
          university: universityMock
        }),
        new FakeStudent({
          _id: studentId2,
          name: 'Jane Smith',
          university: null
        })
      ];

      mockFind.mockImplementation(() => ({
        select: () => ({
          populate: () => Promise.resolve(mockStudents)
        })
      }));

      const result = await service.getStudentsByIds([studentId1, studentId2]);
      
      expect(mockFind).toHaveBeenCalledWith({ 
        _id: { $in: [studentId1, studentId2] }
      });
      
      expect(result).toEqual([
        {
          _id: studentId1,
          name: 'John Doe',
          university: 'Test University'
        },
        {
          _id: studentId2,
          name: 'Jane Smith', 
          university: null
        }
      ]);
    });

    it('should return empty array when no students found', async () => {
      mockFind.mockImplementation(() => ({
        select: () => ({
          populate: () => Promise.resolve([])
        })
      }));

      const result = await service.getStudentsByIds([studentId1]);
      expect(result).toEqual([]);
    });

    it('should throw error on database failure', async () => {
      mockFind.mockImplementation(() => ({
        select: () => ({
          populate: () => Promise.reject(new Error('Database error'))
        })
      }));

      await expect(service.getStudentsByIds([studentId1]))
        .rejects
        .toThrow('Error fetching students: Database error');
    });
  });

  describe('getStudentById', () => {
    it('should return formatted student with university name', async () => {
      const mockStudent = new FakeStudent({
        _id: studentId1,
        name: 'John Doe',
        university: universityMock
      });

      mockFindById.mockImplementation(() => ({
        select: () => ({
          populate: () => Promise.resolve(mockStudent)
        })
      }));

      const result = await service.getStudentById(studentId1);
      expect(result).toEqual({
        _id: studentId1,
        name: 'John Doe',
        university: 'Test University'
      });
    });

    it('should throw error if student not found', async () => {
      mockFindById.mockImplementation(() => ({
        select: () => ({
          populate: () => Promise.resolve(null)
        })
      }));

      await expect(service.getStudentById(studentId1))
        .rejects
        .toThrow('Error fetching student: Student not found');
    });

    it('should throw error on database failure', async () => {
      mockFindById.mockImplementation(() => ({
        select: () => ({
          populate: () => Promise.reject(new Error('Connection error'))
        })
      }));

      await expect(service.getStudentById(studentId1))
        .rejects
        .toThrow('Error fetching student: Connection error');
    });
  });
});
