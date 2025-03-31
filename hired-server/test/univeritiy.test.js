// test/universityService.test.js
import { jest, describe, it, expect, beforeEach } from '@jest/globals';

// Create a mock model with explicit implementation
const mockFind = jest.fn();
const mockModel = {
  find: mockFind
};

// Mock the module
jest.mock('../models/University.js', () => {
  return {
    __esModule: true,
    default: mockModel
  };
});

// Import after mocking
import UniversityService from '../services/universityService.js';

describe('UniversityService', () => {
  let service;
  
  beforeEach(() => {
    service = new UniversityService(mockModel);
    jest.clearAllMocks();
  });

  describe('getAllUniversitiesForDropdown', () => {
    it('should return formatted universities for dropdown', async () => {
      const mockDBUniversities = [
        { _id: 'univ1', name: 'University 1', location: 'Location 1' },
        { _id: 'univ2', name: 'University 2', location: 'Location 2' },
        { _id: 'univ3', name: 'University 3', location: 'Location 3' }
      ];
      
      // Use a manual Promise implementation to ensure it resolves
      mockFind.mockImplementation(() => Promise.resolve(mockDBUniversities));

      const result = await service.getAllUniversitiesForDropdown();
      
      expect(mockFind).toHaveBeenCalledWith({}, 'name');
      expect(result).toEqual([
        { id: 'univ1', name: 'University 1' },
        { id: 'univ2', name: 'University 2' },
        { id: 'univ3', name: 'University 3' }
      ]);
    }, 10000); // Increase timeout to 10 seconds
    
    it('should return empty array when no universities found', async () => {
      mockFind.mockImplementation(() => Promise.resolve([]));

      const result = await service.getAllUniversitiesForDropdown();
      
      expect(mockFind).toHaveBeenCalledWith({}, 'name');
      expect(result).toEqual([]);
    }, 10000);
    
    it('should handle universities without _id', async () => {
      const mockDBUniversities = [
        { name: 'University 1' }, // Missing _id
        { _id: 'univ2', name: 'University 2' }
      ];
      
      mockFind.mockImplementation(() => Promise.resolve(mockDBUniversities));

      const result = await service.getAllUniversitiesForDropdown();
      
      expect(mockFind).toHaveBeenCalledWith({}, 'name');
      expect(result.length).toBe(2);
      expect(result[0].name).toBe('University 1');
      expect(result[1].id).toBe('univ2');
    }, 10000);
    
    it('should handle universities with undefined name', async () => {
      const mockDBUniversities = [
        { _id: 'univ1' }, // Missing name
        { _id: 'univ2', name: 'University 2' }
      ];
      
      mockFind.mockImplementation(() => Promise.resolve(mockDBUniversities));

      const result = await service.getAllUniversitiesForDropdown();
      
      expect(result.length).toBe(2);
      expect(result[0].id).toBe('univ1');
      expect(result[0].name).toBeUndefined();
      expect(result[1].name).toBe('University 2');
    }, 10000);
    
    it('should handle database errors', async () => {
      const dbError = new Error('An error occurred while sending notifications. Please try again later.');
      mockFind.mockImplementation(() => Promise.reject(dbError));

      await expect(service.getAllUniversitiesForDropdown()).rejects.toThrow(dbError);
    }, 10000);
  });

  it('should handle null _id and name values gracefully', async () => {
    const mockDBUniversities = [
      { _id: null, name: null }
    ];

    mockFind.mockImplementation(() => Promise.resolve(mockDBUniversities));

    const result = await service.getAllUniversitiesForDropdown();

    expect(result).toEqual([{ id: null, name: null }]);
  }, 10000);

  it('should ignore additional unexpected fields from database', async () => {
    const mockDBUniversities = [
      { _id: 'u123', name: 'Uni Extra', ranking: 1, city: 'Halifax' }
    ];

    mockFind.mockImplementation(() => Promise.resolve(mockDBUniversities));

    const result = await service.getAllUniversitiesForDropdown();

    expect(result).toEqual([{ id: 'u123', name: 'Uni Extra' }]);
    expect(result[0].ranking).toBeUndefined();
    expect(result[0].city).toBeUndefined();
  }, 10000);

});