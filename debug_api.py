import requests
import json

# Test the actual API call that frontend makes
response = requests.post('http://localhost:5001/api/skills', 
                        json={'careerPath': {'title': 'Software Engineer'}})

print("Status Code:", response.status_code)
print("Response Headers:", dict(response.headers))
print("Raw Response Text:")
print(response.text)
print("\nParsed JSON:")
try:
    data = response.json()
    print(json.dumps(data, indent=2))
except:
    print("Failed to parse JSON")
