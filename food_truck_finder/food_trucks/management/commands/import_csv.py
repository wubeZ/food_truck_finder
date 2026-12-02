from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from utils.import_csv_to_mongodb import import_csv_to_mongodb

DEFAULT_CSV = Path(settings.BASE_DIR) / 'data' / 'food-truck-data.csv'

class Command(BaseCommand):
    help = 'Import data from CSV file to MongoDB'

    def add_arguments(self, parser):
        parser.add_argument('csv_file', nargs='?', default=DEFAULT_CSV,
                            help=f'Path to the CSV file (default: {DEFAULT_CSV})')

    def handle(self, *args, **options):
        count = import_csv_to_mongodb(options['csv_file'])
        self.stdout.write(self.style.SUCCESS(f'Imported {count} food trucks'))
