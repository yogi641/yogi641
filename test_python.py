import requests

# Test the Python server
response = requests.post('http://localhost:8000/search_by_keyword', 
                        json={'keyword': 'software'})

print("Status Code:", response.status_code)
print("Response:", response.text)
print("JSON:", response.json())
