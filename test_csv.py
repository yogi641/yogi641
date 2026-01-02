import requests

# Test the API directly
print("Testing CSV data integration...")

try:
    response = requests.post('http://localhost:5001/api/skills', 
                            json={'careerPath': {'title': 'Animation'}})
    
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    
    if response.status_code == 200:
        data = response.json()
        if 'education' in data and 'Education' in data['education']:
            print("✅ CSV data working!")
            print(f"Education: {data['education']['Education']}")
            print(f"Subjects: {data['education']['Subjects']}")
        else:
            print("❌ CSV data not working")
    else:
        print("❌ API call failed")
        
except Exception as e:
    print(f"❌ Error: {e}")
