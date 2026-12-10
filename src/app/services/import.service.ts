import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

//own modules
import { UtilsService } from './utils.service';
import { AuthenticationService } from './auth.service';
import { ServerResponse } from 'src/app/shared/models/server-models';

/**
 * Handles the import of lists of objects from a CSV file.
 * The server parses the file itself, this service only uploads it
 * and offers some helpers to preview the file on the client.
 */
@Injectable()
export class ImportService {
	hostname: string;
	url: string;

	constructor(
		private utilsService: UtilsService,
		private http: HttpClient,
		private authService: AuthenticationService) {
		this.hostname = this.utilsService.hostName();
	}

	/**
	 * Imports a list of objects of the given type from a CSV file.
	 * The file is uploaded as multipart form data in the field 'file'.
	 * @param objectType group, room or device
	 * @param file the CSV file to import
	 * @returns group and room imports answer with one response,
	 *          device imports answer with a list of responses (one per device)
	 */
	importObject(objectType: string, file: File): Observable<ServerResponse | ServerResponse[]> {
		this.url = this.hostname + `/${objectType}s/import`;
		let formData: FormData = new FormData();
		formData.append('file', file, file.name);
		return this.http.post<ServerResponse | ServerResponse[]>(this.url, formData, { headers: this.authService.headers });
	}

	/**
	 * Reads the given file and splits it into rows and fields.
	 * The import files are semicolon separated.
	 * @param file the CSV file to parse
	 */
	parseCsv(file: File): Promise<string[][]> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => {
				const rows: string[][] = [];
				for (let line of String(reader.result).split(/\r?\n/)) {
					if (line.trim() == "") {
						continue;
					}
					rows.push(line.split(";"));
				}
				resolve(rows);
			};
			reader.onerror = () => reject(reader.error);
			reader.readAsText(file);
		});
	}

	/**
	 * The header line is mandatory for room and device imports, but optional for groups.
	 */
	requiresHeader(objectType: string): boolean {
		return objectType == 'room' || objectType == 'device';
	}

	/**
	 * Returns the fields the server expects for the given object type.
	 */
	expectedColumns(objectType: string): string[] {
		switch (objectType) {
			case 'group': return ['name', 'description', 'group type', 'member'];
			case 'room': return ['name', 'hwconf', 'description', 'count', 'control', 'network', 'type', 'places', 'rows'];
			case 'device': return ['room', 'mac', 'serial', 'inventary', 'locality', 'hwconf', 'owner', 'name', 'ip', 'wlanmac', 'wlanip', 'row', 'place'];
		}
		return [];
	}

	/**
	 * Returns the mandatory fields for the given object type.
	 */
	requiredColumns(objectType: string): string[] {
		switch (objectType) {
			case 'group': return ['name', 'description', 'group type'];
			case 'room': return ['name', 'hwconf'];
			case 'device': return ['room', 'mac'];
		}
		return [];
	}

	/**
	 * Checks if the header row contains all mandatory fields.
	 * @param objectType group, room or device
	 * @param header the parsed header row of the import file
	 */
	missingRequiredColumns(objectType: string, header: string[]): string[] {
		const normalized = header.map(value => value.trim().toLowerCase());
		return this.requiredColumns(objectType).filter(column => normalized.indexOf(column) == -1);
	}
}
