import requests

# Test the API
response = requests.post('http://localhost:5001/api/skills', 
                        json={'careerPath': {'title': 'Animation'}})

print("Status:", response.status_code)
print("Response:", response.json())
