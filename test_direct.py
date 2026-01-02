import requests

# Test direct API call
try:
    response = requests.post('http://localhost:5001/api/skills', 
                        json={'careerPath': {'title': 'Animation'}}, 
                        timeout=5)
    
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    
    if response.status_code == 200:
        data = response.json()
        if 'education' in data:
            print("✅ CSV data working!")
            print(f"Education: {data['education']}")
        else:
            print("❌ Static data returned")
    else:
        print("❌ API call failed")
        
except Exception as e:
    print(f"❌ Error: {e}")
