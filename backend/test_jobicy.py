import requests
import xml.etree.ElementTree as ET

url = "https://jobicy.com/?feed=job_feed"

response = requests.get(url, timeout=30)
response.raise_for_status()

root = ET.fromstring(response.text)

channel = root.find("channel")
items = channel.findall("item")

print("Total jobs:", len(items))

# Inspect only the first job
first_item = items[0]

# print("\n========== AVAILABLE XML FIELDS ==========")

# for element in first_item:
#     print("Field name:", element.tag)
#     print("Field value:", element.text[:200] if element.text else None)
#    print("--------------------------------")

print("\n========== FIRST JOB: RAW XML ==========")

first_item = items[0]

ET.indent(first_item, space="    ")

print(ET.tostring(first_item, encoding="unicode"))