# Custom Reading Plan File Format Guide

## Overview
This guide explains how to format files for uploading custom Bible reading plans to the system.

## Supported File Formats
- **CSV** (Comma-Separated Values)
- **TSV** (Tab-Separated Values)
- **TXT** (Plain Text)

## File Structure

### Method 1: Delimited Format (CSV/TSV)
Create a file with columns separated by commas (CSV) or tabs (TSV):

```
Book,Chapter Start,Chapter End,Verse Start,Verse End,Notes
Genesis,1,1,,,"The Creation Story"
Genesis,2,2,,,"Adam and Eve"
Exodus,1,2,,,"The Israelites in Egypt"
```

**Required Columns:**
1. **Book** - Bible book name (e.g., "Genesis", "Psalms")
2. **Chapter Start** - Starting chapter number
3. **Chapter End** - Ending chapter number (can be same as start)

**Optional Columns:**
4. **Verse Start** - Starting verse number (optional)
5. **Verse End** - Ending verse number (optional)
6. **Notes** - Additional notes or context (optional)

### Method 2: Plain Text Format
Create a simple text file with one reading per line:

```
Genesis 1 - The Creation Story
Genesis 2 - Adam and Eve
Exodus 1-2 - The Israelites in Egypt
Psalms 23 - The Lord is My Shepherd
```

## Sample Files

### Sample CSV File
```csv
Book,Chapter Start,Chapter End,Verse Start,Verse End,Notes
Genesis,1,1,,,The Creation Story
Genesis,2,2,,,Adam and Eve
Genesis,3,3,,,The Fall of Man
Genesis,4,4,,,Cain and Abel
Genesis,5,5,,,From Adam to Noah
Genesis,6,6,,,Noah and the Flood
Genesis,7,8,,,The Flood Begins
Genesis,9,9,,,The Flood Ends
Genesis,10,11,,,Tower of Babel
Exodus,1,2,,,The Israelites in Egypt
Exodus,3,4,,,Moses and the Burning Bush
Exodus,5,6,,,Moses Confronts Pharaoh
Exodus,7,8,,,The First Plagues
Exodus,9,10,,,More Plagues on Egypt
Exodus,11,12,,,The Passover and Exodus
```

### Sample TSV File
```
Book	Chapter Start	Chapter End	Notes
Matthew	1	2	Birth of Jesus
Matthew	3	4	Baptism and Temptation
Matthew	5	7	Sermon on the Mount
Matthew	8	9	Miracles of Jesus
Matthew	10	10	Jesus Sends Out the Twelve
Matthew	13	13	Parables of the Kingdom
Matthew	14	14	Feeding the Five Thousand
Matthew	16	16	Peter Confession
Matthew	26	26	The Last Supper
Matthew	27	28	Crucifixion and Resurrection
```

### Sample Plain Text File
```
Genesis 1 - The Creation Story
Genesis 2 - Adam and Eve
Genesis 3 - The Fall of Man
Genesis 4 - Cain and Abel
Genesis 5 - From Adam to Noah
Genesis 6 - Noah and the Flood
Genesis 7-8 - The Flood Begins
Genesis 9 - The Flood Ends
Genesis 10-11 - Tower of Babel
Exodus 1-2 - The Israelites in Egypt
Exodus 3-4 - Moses and the Burning Bush
Exodus 5-6 - Moses Confronts Pharaoh
Exodus 7-8 - The First Plagues
Exodus 9-10 - More Plagues on Egypt
Exodus 11-12 - The Passover and Exodus
```

## Tips for Creating Files

1. **Consistency**: Keep the same format throughout your file
2. **Book Names**: Use standard Bible book names (check spelling)
3. **Numbers Only**: Chapter and verse columns should contain only numbers
4. **Quotes**: If using CSV and your notes contain commas, wrap the entire field in quotes
5. **File Size**: Keep files under 5MB for best performance

## Common Mistakes to Avoid

❌ Don't use special characters in book names:
```
# Wrong
Genèse,1,1

# Correct
Genesis,1,1
```

❌ Don't mix formats in the same file:
```
# Wrong
Genesis,1,1
Exodus 2-3
Leviticus	4	5
```

❌ Don't include headers in plain text files:
```
# Wrong
Day 1: Genesis 1
Day 2: Genesis 2

# Correct
Genesis 1
Genesis 2
```

## Best Practices

✅ Use descriptive notes to enhance the reading experience
✅ Organize your plan logically (chronologically, thematically, etc.)
✅ Test your file with a small sample before uploading the complete plan
✅ Save backups of your original files

## Troubleshooting

**Issue**: "Failed to parse file" error
**Solution**: Check that your file uses one consistent format and doesn't contain special characters

**Issue**: Some days are missing or incorrect
**Solution**: Verify that all required columns are present and properly formatted

**Issue**: File upload fails
**Solution**: Ensure your file is under 5MB and in a supported format (.csv, .tsv, .txt)

By following this guide, you can easily create and upload custom Bible reading plans to share with your community.